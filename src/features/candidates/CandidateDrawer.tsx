import { useDialogFocus } from '../../components/dialogs/useDialogFocus';
import { Check, X, ShieldCheck } from 'lucide-react';
import type { Workspace } from '../../app/useWorkspace';

export function CandidateDrawer({
  workspace,
}: {
  workspace: Pick<
    Workspace,
    | 'candidates'
    | 'selected'
    | 'setSelected'
    | 'reviewNote'
    | 'setReviewNote'
    | 'flash'
    | 'saveCandidates'
    | 'recordReview'
  >;
}) {
  const {
    candidates,
    selected,
    setSelected,
    reviewNote,
    setReviewNote,
    flash,
    saveCandidates,
    recordReview,
  } = workspace;
  const dialogRef = useDialogFocus(Boolean(selected), () => setSelected(null));
  return (
    <>
      {' '}
      {selected && (
        <div className="overlay drawer-overlay" onClick={() => setSelected(null)}>
          <section
            ref={dialogRef}
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Candidate evidence review"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-top">
              <span className="eyebrow">CANDIDATE WORKSPACE</span>
              <button
                className="icon-btn"
                aria-label="Close profile"
                onClick={() => setSelected(null)}
              >
                <X size={21} />
              </button>
            </div>
            <div className={'avatar large ' + selected.color}>{selected.initials}</div>
            <h2>{selected.name}</h2>
            <p>{selected.role} · Synthetic record</p>
            <span className="badge neutral">{selected.stage}</span>
            <div className="info-banner compact">
              <ShieldCheck size={21} />
              <p>No candidate score. No automated recommendation. Decisions belong to you.</p>
            </div>
            <h3>Criterion-level evidence</h3>
            <p className="muted">Illustrative review structure. No resumes have been processed.</p>
            {['Relevant experience', 'Role-specific skills', 'Required qualifications'].map(
              (criterion) => (
                <div className="criterion" key={criterion}>
                  <div>
                    <strong>{criterion}</strong>
                    <span className="badge amber">NEEDS REVIEW</span>
                  </div>
                  <p>Unknown — no source document attached.</p>
                  <small>Evidence citation unavailable. Do not infer a pass or fail.</small>
                </div>
              ),
            )}
            <h3>Human review</h3>
            <label className="review-label">
              Review note
              <textarea
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Record your reasoning. Do not enter real personal data."
              />
            </label>
            <button
              className="btn secondary full"
              disabled={!reviewNote.trim()}
              onClick={recordReview}
            >
              <Check size={16} />
              Mark human review complete
            </button>
            <label className="review-label">
              Human-controlled stage
              <select
                value={selected.stage}
                onChange={(e) => {
                  const next = { ...selected, stage: e.target.value };
                  saveCandidates(candidates.map((c) => (c.id === selected.id ? next : c)));
                  setSelected(next);
                  flash('Pipeline stage updated by demo recruiter.');
                }}
              >
                {['Intake', 'Evidence review', 'Interview', 'Decision', 'Hired', 'Rejected'].map(
                  (s) => (
                    <option key={s}>{s}</option>
                  ),
                )}
              </select>
            </label>
            <div className="form-note">
              Stage changes here are a local prototype demonstration, not an authorized hiring
              workflow.
            </div>
          </section>
        </div>
      )}{' '}
    </>
  );
}
