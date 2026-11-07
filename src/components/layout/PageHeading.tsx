import { Users, Plus } from 'lucide-react';
import type { Workspace } from '../../app/useWorkspace';

export function PageHeading({
  workspace,
}: {
  workspace: Pick<Workspace, 'page' | 'setModal' | 'nav'>;
}) {
  const { page, setModal, nav } = workspace;
  return (
    <>
      {' '}
      <div className="page-heading">
        <div>
          <div className="eyebrow">YOUR TALENT WORKSPACE</div>
          <h1>
            {page === 'Overview'
              ? 'A clearer view of your hiring.'
              : page === 'Candidates'
                ? 'People, not just profiles.'
                : page === 'Jobs'
                  ? 'Build your next great team.'
                  : page === 'Interviews'
                    ? 'Make every conversation count.'
                    : page === 'Business impact'
                      ? 'Make the business case.'
                      : page === 'Recruiting lab'
                        ? 'Evidence to interview. With you in control.'
                        : 'Workspace settings'}
          </h1>
          <p>
            {page === 'Overview'
              ? 'Welcome back, Jamie. Here’s where things stand today.'
              : page === 'Candidates'
                ? 'Review evidence, resolve unknowns, and keep people moving.'
                : page === 'Jobs'
                  ? 'Define what matters. Give every candidate a consistent process.'
                  : page === 'Interviews'
                    ? 'Thoughtful preparation. Human-approved next steps.'
                    : page === 'Business impact'
                      ? 'Measure capacity, cost, and cash benefit — without confusing them.'
                      : page === 'Recruiting lab'
                        ? 'The challenge workflow: deterministic controls, grounded AI, and explicit human authority.'
                        : 'Your local prototype preferences and data controls.'}
          </p>
        </div>
        <div className="heading-actions">
          {page === 'Overview' ? (
            <>
              <button
                className="btn secondary"
                onClick={() => {
                  nav('Candidates');
                }}
              >
                <Users size={16} />
                View candidates
              </button>
              <button className="btn primary" onClick={() => setModal('job')}>
                <Plus size={17} />
                Create job
              </button>
            </>
          ) : page === 'Candidates' ? (
            <button className="btn primary" onClick={() => setModal('candidate')}>
              <Plus size={17} />
              Add candidate
            </button>
          ) : page === 'Jobs' ? (
            <button className="btn primary" onClick={() => setModal('job')}>
              <Plus size={17} />
              Create job
            </button>
          ) : page === 'Interviews' ? (
            <button className="btn primary" onClick={() => setModal('interview')}>
              <Plus size={17} />
              Plan interview
            </button>
          ) : null}
        </div>
      </div>{' '}
    </>
  );
}
