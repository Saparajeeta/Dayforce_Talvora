/** Prototype-only adapter. This is not a secure or multi-user data store. */
const PREFIX = 'talvora-';
function sameShape(value: unknown, sample: unknown): boolean {
  if (Array.isArray(sample))
    return (
      Array.isArray(value) &&
      value.every((item) => sample.length === 0 || sameShape(item, sample[0]))
    );
  if (sample !== null && typeof sample === 'object')
    return (
      value !== null &&
      typeof value === 'object' &&
      Object.entries(sample).every(([key, expected]) =>
        sameShape((value as Record<string, unknown>)[key], expected),
      )
    );
  return typeof value === typeof sample;
}
export function read<T>(key: string, fallback: T): T {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) || 'null');
    return sameShape(value, fallback) ? (value as T) : fallback;
  } catch {
    return fallback;
  }
}
export function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export function readNote(candidateId: number): string {
  try {
    return localStorage.getItem(`${PREFIX}note-${candidateId}`) || '';
  } catch {
    return '';
  }
}
export function writeNote(candidateId: number, note: string): boolean {
  try {
    localStorage.setItem(`${PREFIX}note-${candidateId}`, note);
    return true;
  } catch {
    return false;
  }
}
export function resetWorkspace(): boolean {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => localStorage.removeItem(key));
    return true;
  } catch {
    return false;
  }
}
