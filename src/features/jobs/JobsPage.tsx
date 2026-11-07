import { BriefcaseBusiness, Users, ArrowRight } from 'lucide-react';
import type { Workspace } from '../../app/useWorkspace';

export function JobsPage({
  workspace,
}: {
  workspace: Pick<
    Workspace,
    'page' | 'candidates' | 'jobs' | 'saveJobs' | 'search' | 'setSearch' | 'nav'
  >;
}) {
  const { page, candidates, jobs, saveJobs, search, setSearch, nav } = workspace;
  return (
    <>
      {' '}
      {page === 'Jobs' && (
        <div className="jobs-grid">
          {jobs
            .filter((j) => j.title.toLowerCase().includes(search.toLowerCase()))
            .map((j, i) => (
              <section className="panel job-card" key={i}>
                <div className="job-top">
                  <span className="job-icon">
                    <BriefcaseBusiness size={22} />
                  </span>
                  <span className="badge neutral">{j.status}</span>
                </div>
                <small>{j.team.toUpperCase()}</small>
                <h2>{j.title}</h2>
                <p>{j.location}</p>
                <div className="job-description">Versioned requirements · Human-led decisions</div>
                <div className="job-bottom">
                  <span>
                    <Users size={15} /> {candidates.filter((c) => c.role === j.title).length}{' '}
                    candidates
                  </span>
                  <button
                    className="text-btn"
                    onClick={() => {
                      nav('Candidates');
                      setSearch(j.title);
                    }}
                  >
                    View pipeline <ArrowRight size={15} />
                  </button>
                </div>
                <button
                  className="btn secondary full"
                  onClick={() => {
                    const next = jobs.map((x) =>
                      x === j ? { ...x, status: x.status === 'Open' ? 'Paused' : 'Open' } : x,
                    );
                    saveJobs(next);
                  }}
                >
                  {j.status === 'Open'
                    ? 'Pause vacancy'
                    : j.status === 'Draft'
                      ? 'Publish vacancy locally'
                      : 'Reopen vacancy'}
                </button>
              </section>
            ))}
        </div>
      )}{' '}
    </>
  );
}
