import { beforeEach, describe, it, expect, vi } from 'vitest';
import { read, write, readNote, writeNote, resetWorkspace } from './storage';
beforeEach(() => {
  const store: Record<string, string> = {};
  const storage = new Proxy(store, {
    get(target, key) {
      if (key === 'getItem') return (k: string) => target[k] ?? null;
      if (key === 'setItem')
        return (k: string, v: string) => {
          target[k] = String(v);
        };
      if (key === 'removeItem')
        return (k: string) => {
          delete target[k];
        };
      return target[String(key)];
    },
  });
  vi.stubGlobal('localStorage', storage);
});
describe('prototype storage', () => {
  it('roundtrips valid records', () => {
    expect(write('talvora-test', [{ id: 1, name: 'Test' }])).toBe(true);
    expect(read('talvora-test', [{ id: 0, name: '' }])).toEqual([{ id: 1, name: 'Test' }]);
  });
  it('recovers from malformed JSON', () => {
    localStorage.setItem('bad', '{');
    expect(read('bad', [{ id: 0 }])).toEqual([{ id: 0 }]);
  });
  it('recovers from wrong record shapes', () => {
    write('bad', [{ id: 'string' }]);
    expect(read('bad', [{ id: 0 }])).toEqual([{ id: 0 }]);
  });
  it('resets notes and records without touching other apps', () => {
    write('talvora-candidates', []);
    writeNote(1, 'synthetic note');
    localStorage.setItem('other-app', 'keep');
    expect(resetWorkspace()).toBe(true);
    expect(readNote(1)).toBe('');
    expect(localStorage.getItem('talvora-candidates')).toBeNull();
    expect(localStorage.getItem('other-app')).toBe('keep');
  });
  it('reports storage failure rather than claiming success', () => {
    vi.stubGlobal('localStorage', {
      getItem() {
        throw new Error('blocked');
      },
      setItem() {
        throw new Error('quota');
      },
      removeItem() {
        throw new Error('blocked');
      },
    });
    expect(write('test', [])).toBe(false);
    expect(writeNote(1, 'note')).toBe(false);
    expect(read('test', [])).toEqual([]);
    expect(readNote(1)).toBe('');
  });
});
