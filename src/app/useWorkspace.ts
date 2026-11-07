import React, { useState } from 'react';
import type { Candidate, Job, Meeting } from '../domain/types';
import { seed, initialJobs } from '../data/fixtures';
import { read, write, readNote, writeNote } from '../lib/storage';
import { displayToday } from '../lib/dates';
export function useWorkspace() {
  const [page, setPage] = useState('Overview'),
    [candidates, setCandidates] = useState<Candidate[]>(() => read('talvora-candidates', seed)),
    [jobs, setJobs] = useState<Job[]>(() => read('talvora-jobs', initialJobs)),
    [meetings, setMeetings] = useState<Meeting[]>(() =>
      read('talvora-meetings', [
        {
          name: 'Ethan Park',
          role: 'Frontend Engineer',
          date: '2026-11-09',
          time: '10:30',
          status: 'Draft · not booked',
        },
        {
          name: 'Lucas Chen',
          role: 'Senior Product Designer',
          date: '2026-11-09',
          time: '14:00',
          status: 'Draft · not booked',
        },
      ]),
    ),
    [search, setSearch] = useState(''),
    [filter, setFilter] = useState('All stages'),
    [modal, setModal] = useState(''),
    [selected, setSelected] = useState<Candidate | null>(null),
    [toast, setToast] = useState(''),
    [notice, setNotice] = useState(false),
    [mobile, setMobile] = useState(false),
    [reviewNote, setReviewNote] = useState('');
  function flash(s: string) {
    setToast(s);
    setTimeout(() => setToast(''), 3500);
  }
  function saveCandidates(next: Candidate[]) {
    if (!write('talvora-candidates', next)) {
      flash('Storage unavailable. Change was not saved.');
      return false;
    }
    setCandidates(next);
    return true;
  }
  function saveJobs(next: Job[]) {
    if (!write('talvora-jobs', next)) {
      flash('Storage unavailable. Change was not saved.');
      return false;
    }
    setJobs(next);
    return true;
  }
  function saveMeetings(next: Meeting[]) {
    if (!write('talvora-meetings', next)) {
      flash('Storage unavailable. Change was not saved.');
      return false;
    }
    setMeetings(next);
    return true;
  }
  function recordReview() {
    if (!selected || !reviewNote.trim()) return;
    if (!writeNote(selected.id, reviewNote)) {
      flash('Storage unavailable. Note was not saved.');
      return;
    }
    const next = { ...selected, review: 'Reviewed' };
    if (saveCandidates(candidates.map((c) => (c.id === selected.id ? next : c)))) {
      setSelected(next);
      flash('Human review recorded locally. Unknown evidence remains unknown.');
    }
  }
  function nav(p: string) {
    setPage(p);
    setSearch('');
    setFilter('All stages');
    setMobile(false);
  }
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (modal === 'candidate') {
      const name = String(f.get('name')).trim();
      if (
        !saveCandidates([
          ...candidates,
          {
            id: Date.now(),
            name,
            role: String(f.get('role')),
            initials: name
              .split(' ')
              .map((x) => x[0])
              .slice(0, 2)
              .join('')
              .toUpperCase(),
            color: 'blue',
            stage: 'Intake',
            review: 'Needs review',
            date: displayToday(),
          },
        ])
      )
        return;
      flash('Synthetic candidate added to intake.');
    }
    if (modal === 'job') {
      const next = [
        ...jobs,
        {
          title: String(f.get('title')),
          team: String(f.get('team')),
          location: String(f.get('location')),
          status: 'Draft',
        },
      ];
      if (!saveJobs(next)) return;
      flash('Draft vacancy created.');
    }
    if (modal === 'interview') {
      const person = candidates.find(
        (c) => c.id === Number(f.get('candidate')) && c.stage === 'Interview',
      );
      if (!person) {
        flash('Select a candidate eligible for interview.');
        return;
      }
      const next = [
        ...meetings,
        {
          name: person.name,
          role: person.role,
          date: String(f.get('date')),
          time: String(f.get('time')),
          status: 'Draft · not booked',
        },
      ];
      if (!saveMeetings(next)) return;
      flash('Interview draft saved. No invitations were sent.');
    }
    setModal('');
  }
  const filtered = candidates.filter(
    (c) =>
      (c.name + ' ' + c.role).toLowerCase().includes(search.toLowerCase()) &&
      (filter === 'All stages' || c.stage === filter),
  );
  const needs = candidates.filter((c) => c.review === 'Needs review').length;
  function exportData() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(
      new Blob(
        [
          JSON.stringify(
            {
              prototype: true,
              candidates,
              jobs,
              meetings,
              reviewNotes: Object.fromEntries(candidates.map((c) => [c.id, readNote(c.id)])),
            },
            null,
            2,
          ),
        ],
        { type: 'application/json' },
      ),
    );
    a.download = 'talvora-synthetic-workspace.json';
    a.click();
    URL.revokeObjectURL(a.href);
  }
  return {
    page,
    setPage,
    candidates,
    setCandidates,
    jobs,
    setJobs,
    meetings,
    setMeetings,
    search,
    setSearch,
    filter,
    setFilter,
    modal,
    setModal,
    selected,
    setSelected,
    toast,
    setToast,
    notice,
    setNotice,
    mobile,
    setMobile,
    reviewNote,
    setReviewNote,
    flash,
    saveCandidates,
    saveJobs,
    saveMeetings,
    recordReview,
    nav,
    submit,
    filtered,
    needs,
    exportData,
  };
}
export type Workspace = ReturnType<typeof useWorkspace>;
