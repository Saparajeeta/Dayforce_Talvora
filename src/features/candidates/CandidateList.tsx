import { readNote } from '../../lib/storage';
import {
  Search,
  ArrowUpRight,
  ArrowRight,
  ShieldCheck,
  SlidersHorizontal,
  Download,
  CheckCircle2,
  CircleHelp,
} from 'lucide-react';
import type { Workspace } from '../../app/useWorkspace';

export function CandidateList({
  workspace,
}: {
  workspace: Pick<
    Workspace,
    | 'page'
    | 'candidates'
    | 'search'
    | 'setSearch'
    | 'filter'
    | 'setFilter'
    | 'setSelected'
    | 'setReviewNote'
    | 'nav'
    | 'filtered'
    | 'exportData'
  >;
}) {
  const {
    page,
    candidates,
    search,
    setSearch,
    filter,
    setFilter,
    setSelected,
    setReviewNote,
    nav,
    filtered,
    exportData,
  } = workspace;
  return (
    <>
      {' '}
      {(page === 'Overview' || page === 'Candidates') && (
        <section className="panel candidate-panel">
          <div className="section-top">
            <div>
              <h2>
                {page === 'Overview' ? 'Candidate activity' : 'Candidate workspace'}{' '}
                <span className="count">{candidates.length}</span>
              </h2>
              <p>
                {page === 'Overview'
                  ? 'The latest people moving through your workspace.'
                  : 'Synthetic records only · changes are saved in this browser.'}
              </p>
            </div>
            {page === 'Overview' ? (
              <button className="text-btn" onClick={() => nav('Candidates')}>
                View all candidates <ArrowRight size={15} />
              </button>
            ) : (
              <button className="btn secondary" onClick={exportData}>
                <Download size={15} />
                Export
              </button>
            )}
          </div>
          <div className="table-tools">
            <label className="search">
              <Search size={17} />
              <input
                placeholder="Search candidates or roles..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <kbd>⌘ K</kbd>
            </label>
            <label className="filter">
              <SlidersHorizontal size={15} />
              <select
                aria-label="Filter stage"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                {[
                  'All stages',
                  'Intake',
                  'Evidence review',
                  'Interview',
                  'Decision',
                  'Hired',
                  'Rejected',
                ].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <span className="results">{filtered.length} candidates</span>
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Applied for</th>
                  <th>Stage</th>
                  <th>Evidence status</th>
                  <th>Added</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, page === 'Overview' ? 4 : 100).map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => {
                      setSelected(c);
                      setReviewNote(readNote(c.id));
                    }}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setSelected(c);
                        setReviewNote(readNote(c.id));
                      }
                    }}
                  >
                    <td>
                      <div className="person">
                        <div className={'avatar ' + c.color}>{c.initials}</div>
                        <div>
                          <strong>{c.name}</strong>
                          <small>Synthetic candidate</small>
                        </div>
                      </div>
                    </td>
                    <td>{c.role}</td>
                    <td>
                      <span className={'badge ' + (c.stage === 'Interview' ? 'violet' : 'neutral')}>
                        <span />
                        {c.stage}
                      </span>
                    </td>
                    <td>
                      <span className={'review ' + (c.review === 'Reviewed' ? 'reviewed' : '')}>
                        {c.review === 'Reviewed' ? (
                          <CheckCircle2 size={14} />
                        ) : (
                          <CircleHelp size={14} />
                        )}{' '}
                        {c.review}
                      </span>
                    </td>
                    <td className="muted">{c.date}</td>
                    <td>
                      <ArrowUpRight size={17} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="empty">No candidates match. Try another name or stage.</div>
            )}
          </div>
          <div className="table-footer">
            <ShieldCheck size={14} /> Evidence, not a score. Every candidate deserves a thoughtful
            review.<span>All times in Asia/Kolkata</span>
          </div>
        </section>
      )}{' '}
    </>
  );
}
