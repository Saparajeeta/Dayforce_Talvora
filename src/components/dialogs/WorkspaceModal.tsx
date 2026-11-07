import { useDialogFocus } from './useDialogFocus';
import { resetWorkspace } from '../../lib/storage';
import { todayIso } from '../../lib/dates';
import { ArrowRight, X, FileText, ShieldCheck } from 'lucide-react';
import type { Workspace } from '../../app/useWorkspace';

export function WorkspaceModal({
  workspace,
}: {
  workspace: Pick<Workspace, 'candidates' | 'jobs' | 'modal' | 'setModal' | 'submit'>;
}) {
  const { candidates, jobs, modal, setModal, submit } = workspace;
  const dialogRef = useDialogFocus(Boolean(modal), () => setModal(''));
  return (
    <>
      {' '}
      {modal && (
        <div className="overlay" onClick={() => setModal('')}>
          <section
            ref={dialogRef}
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={modal === 'reset' ? 'Reset workspace' : 'Create ' + modal}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="close icon-btn" aria-label="Close" onClick={() => setModal('')}>
              <X size={20} />
            </button>
            <span className="eyebrow">LOCAL PROTOTYPE</span>
            <h2>
              {modal === 'job'
                ? 'Create a vacancy'
                : modal === 'candidate'
                  ? 'Add a synthetic candidate'
                  : modal === 'reset'
                    ? 'Reset this workspace?'
                    : 'Plan an interview'}
            </h2>
            <p>
              {modal === 'reset'
                ? 'All local changes will be lost. This only affects this browser.'
                : 'Use fictitious data only. Changes stay in this browser.'}
            </p>
            {modal === 'reset' ? (
              <button
                className="btn danger full"
                onClick={() => {
                  if (resetWorkspace()) location.reload();
                  else alert('Unable to clear local storage. Use browser site-data settings.');
                }}
              >
                Restore demo data
              </button>
            ) : (
              <form onSubmit={submit}>
                {modal === 'job' ? (
                  <>
                    <label>
                      Job title
                      <input
                        name="title"
                        required
                        maxLength={100}
                        placeholder="e.g. Senior Product Designer"
                      />
                    </label>
                    <label>
                      Department
                      <select name="team">
                        <option>Design</option>
                        <option>Engineering</option>
                        <option>Product</option>
                        <option>Operations</option>
                      </select>
                    </label>
                    <label>
                      Location
                      <input
                        name="location"
                        required
                        placeholder="Bengaluru · Hybrid"
                        maxLength={100}
                      />
                    </label>
                  </>
                ) : modal === 'candidate' ? (
                  <>
                    <label>
                      Full name
                      <input
                        name="name"
                        required
                        pattern=".*\S.*"
                        maxLength={80}
                        placeholder="e.g. Alex Morgan"
                      />
                    </label>
                    <label>
                      Applied for
                      <select name="role">
                        {jobs.map((j) => (
                          <option key={j.title}>{j.title}</option>
                        ))}
                      </select>
                    </label>
                    <div className="form-note">
                      <FileText size={17} />
                      Resume upload and parsing are not connected. Evidence remains unknown until
                      human review.
                    </div>
                  </>
                ) : (
                  <>
                    <label>
                      Candidate
                      <select name="candidate" aria-label="Candidate">
                        {candidates
                          .filter((c) => c.stage === 'Interview')
                          .map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                      </select>
                    </label>
                    <div className="form-grid">
                      <label>
                        Date
                        <input
                          type="date"
                          name="date"
                          required
                          min={todayIso()}
                          defaultValue={todayIso()}
                        />
                      </label>
                      <label>
                        Time (IST)
                        <input type="time" name="time" defaultValue="10:30" required />
                      </label>
                    </div>
                    <div className="form-note">
                      <ShieldCheck size={18} />
                      This saves a draft only. No availability is checked, calendar event created,
                      or invitation sent.
                    </div>
                  </>
                )}
                <button
                  disabled={
                    modal === 'interview' && !candidates.some((c) => c.stage === 'Interview')
                  }
                  className="btn primary full"
                  type="submit"
                >
                  {modal === 'job'
                    ? 'Save draft vacancy'
                    : modal === 'candidate'
                      ? 'Add to intake'
                      : 'Save interview draft'}
                  <ArrowRight size={16} />
                </button>
              </form>
            )}
          </section>
        </div>
      )}{' '}
    </>
  );
}
