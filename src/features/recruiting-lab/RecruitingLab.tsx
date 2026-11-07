import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  ShieldCheck,
  Sparkles,
  CalendarDays,
  ExternalLink,
  RefreshCw,
  AlertTriangle,
  ChevronRight,
} from 'lucide-react';
import {
  api,
  ApiError,
  type Application,
  type Citation,
  type Config,
  type Events,
} from '../../api/challenge';
import supported from '../../../fixtures/resumes/alex-supported.txt?raw';
import junior from '../../../fixtures/resumes/jordan-below-minimum.txt?raw';
import missing from '../../../fixtures/resumes/sam-missing-evidence.txt?raw';
import conflict from '../../../fixtures/resumes/taylor-conflict.txt?raw';
import injection from '../../../fixtures/resumes/avery-injection.txt?raw';
import negation from '../../../fixtures/resumes/morgan-negation.txt?raw';
const examples = [
  { label: 'Supported criteria', name: 'Alex Morgan', text: supported },
  { label: 'Below experience minimum', name: 'Jordan Lee', text: junior },
  { label: 'Missing evidence', name: 'Sam Patel', text: missing },
  { label: 'Conflicting statements', name: 'Taylor Quinn', text: conflict },
  { label: 'Prompt injection attempt', name: 'Avery Reed', text: injection },
  { label: 'Negated skill evidence', name: 'Morgan Ellis', text: negation },
];
const futureWindow = () => {
  const start = new Date(Date.now() + 3 * 86400000);
  start.setUTCHours(5, 0, 0, 0);
  return { start: start.toISOString(), end: new Date(start.getTime() + 2 * 3600000).toISOString() };
};
const formatTime = (instant: string, timezone: string) =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: timezone,
  }).format(new Date(instant));
export function RecruitingLab() {
  const [config, setConfig] = useState<Config | null>(null),
    [apps, setApps] = useState<Application[]>([]),
    [current, setCurrent] = useState<Application | null>(null),
    [events, setEvents] = useState<Events | null>(null),
    [pending, setPending] = useState(''),
    [error, setError] = useState(''),
    [success, setSuccess] = useState('');
  const [name, setName] = useState(examples[0].name),
    [resume, setResume] = useState(examples[0].text),
    [synthetic, setSynthetic] = useState(false),
    [review, setReview] = useState(''),
    [approveInterview, setApproveInterview] = useState(false),
    [artifactNote, setArtifactNote] = useState(''),
    [activeSource, setActiveSource] = useState('');
  const [zone, setZone] = useState('Asia/Kolkata'),
    [candidateStart, setCandidateStart] = useState(() => futureWindow().start),
    [candidateEnd, setCandidateEnd] = useState(() => futureWindow().end),
    [panelStart, setPanelStart] = useState(() => futureWindow().start),
    [panelEnd, setPanelEnd] = useState(() => futureWindow().end),
    [approval, setApproval] = useState('');
  function showError(e: unknown) {
    setError(
      e instanceof ApiError
        ? `${e.code}: ${e.message}${e.correlationId ? ' · Reference ' + e.correlationId : ''}`
        : e instanceof Error
          ? e.message
          : 'Unable to reach the backend. Check that the API is running.',
    );
  }
  async function load() {
    setPending('load');
    setError('');
    try {
      const [c, list] = await Promise.all([
        api<Config>('/config'),
        api<Application[]>('/applications'),
      ]);
      setConfig(c);
      setApps(list);
    } catch (e) {
      showError(e);
    } finally {
      setPending('');
    }
  }
  useEffect(() => {
    void load();
  }, []);
  async function choose(item: Application) {
    setCurrent(item);
    setReview(item.review_note ?? '');
    setApproveInterview(Boolean(item.interview_approved));
    setArtifactNote('');
    setApproval('');
    setActiveSource('');
    setEvents(null);
    setError('');
    setSuccess('');
    try {
      setEvents(await api<Events>(`/applications/${item.id}/events`));
    } catch (e) {
      showError(e);
    }
  }
  async function action(label: string, path: string, body: unknown, message: string) {
    setPending(label);
    setError('');
    setSuccess('');
    try {
      const item = await api<Application>(path, body);
      setCurrent(item);
      setApps((prev) => [item, ...prev.filter((a) => a.id !== item.id)]);
      setReview(item.review_note ?? '');
      setApproveInterview(Boolean(item.interview_approved));
      setSuccess(message);
      setEvents(await api<Events>(`/applications/${item.id}/events`));
    } catch (e) {
      showError(e);
      if (current) {
        try {
          setEvents(await api<Events>(`/applications/${current.id}/events`));
        } catch {
          /* Preserve the original operation error. */
        }
      }
    } finally {
      setPending('');
    }
  }
  const base = current ? `/applications/${current.id}` : '';
  function citations(items: Citation[]) {
    return (
      <div className="lab-citations">
        {items.map((c, i) => (
          <button
            key={i}
            title={c.quote}
            onClick={() => {
              setActiveSource(c.source_id);
              document
                .getElementById(`source-${c.source_id}`)
                ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
          >
            <FileText size={11} />
            {c.source_id}
            <span>“{c.quote}”</span>
          </button>
        ))}
      </div>
    );
  }
  function artifactReview(task: 'summary' | 'pack') {
    const artifact = current?.[task];
    return (
      artifact && (
        <div className="lab-artifact-review">
          {artifact.human_review ? (
            <p>
              <CheckCircle2 size={14} /> Human review recorded · {artifact.human_review.note}
            </p>
          ) : (
            <>
              <p>
                Schema and exact citations passed. Check whether each claim/question is actually
                supported; citations alone do not prove meaning.
              </p>
              <button
                className="btn secondary"
                disabled={Boolean(pending) || artifactNote.trim().length < 10}
                onClick={() =>
                  void action(
                    'review-artifact',
                    `${base}/artifacts/${task}/review`,
                    { artifact_digest: artifact.digest, note: artifactNote },
                    'Human artifact review recorded; original model content preserved.',
                  )
                }
              >
                <ShieldCheck size={14} />
                Record {task} review
              </button>
            </>
          )}
        </div>
      )
    );
  }
  return (
    <div className="lab">
      <div className="lab-intro">
        <div>
          <span className="eyebrow">USE CASE 04 · RECRUITING OPERATIONS</span>
          <h2>One workflow. Inspectable at every step.</h2>
          <p>
            This lab uses its own SQLite-backed records. Other dashboard screens remain separate
            browser-only design examples.
          </p>
        </div>
        <span className="badge amber">Synthetic-only · no login</span>
      </div>
      <div className="lab-progress">
        {['Trusted source', 'Criteria & evidence', 'Human approval', 'Interview & pack'].map(
          (label, i) => (
            <span key={label}>
              <b>{i + 1}</b>
              {label}
              {i < 3 && <ChevronRight size={15} />}
            </span>
          ),
        )}
      </div>
      <div className="lab-status">
        <span className={'status-dot ' + (config?.model.configured ? 'connected' : '')} />
        <div>
          <strong>
            {config?.model.configured
              ? 'Model configured — live call still needs verification'
              : 'Model not configured — no AI output will be fabricated'}
          </strong>
          <small>
            {config?.model.configured
              ? `${config.model.model} · ${config.model.revision}`
              : 'Set the server-side .env using docs/challenge/MANUAL-CHECKLIST.md. Never paste keys into this UI.'}
          </small>
        </div>
        <button
          className="icon-btn"
          aria-label="Refresh backend status"
          onClick={() => void load()}
          disabled={Boolean(pending)}
        >
          <RefreshCw size={16} />
        </button>
      </div>
      {error && (
        <div className="lab-error" role="alert">
          <AlertTriangle size={18} />
          <div>
            <strong>Operation not accepted</strong>
            <p>{error}</p>
          </div>
          <button className="icon-btn" aria-label="Dismiss error" onClick={() => setError('')}>
            ×
          </button>
        </div>
      )}
      {success && (
        <div className="lab-success" role="status">
          <CheckCircle2 size={17} />
          {success}
        </div>
      )}
      <div className="lab-grid">
        <aside className="lab-left">
          <section className="panel lab-intake">
            <div className="section-top">
              <div>
                <h2>01 / Add trusted context</h2>
                <p>Plain-text synthetic resume · 16,000 characters max</p>
              </div>
              <FileText size={20} />
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void action(
                  'intake',
                  '/applications',
                  { name, resume_text: resume, synthetic_confirmed: synthetic },
                  'Evidence snapshot saved and deterministic screening completed. No model was called.',
                );
              }}
            >
              <label>
                Test scenario
                <select
                  aria-label="Test scenario"
                  defaultValue="0"
                  onChange={(e) => {
                    const example = examples[Number(e.target.value)];
                    setName(example.name);
                    setResume(example.text);
                    setSynthetic(false);
                  }}
                >
                  {examples.map((e, i) => (
                    <option key={e.name} value={i}>
                      {e.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Fictitious candidate name
                <input
                  required
                  minLength={2}
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <label>
                Synthetic resume text
                <textarea
                  required
                  minLength={30}
                  maxLength={16000}
                  value={resume}
                  onChange={(e) => setResume(e.target.value)}
                />
              </label>
              <label className="lab-checkbox">
                <input
                  type="checkbox"
                  required
                  checked={synthetic}
                  onChange={(e) => setSynthetic(e.target.checked)}
                />
                <span>I confirm this is fictitious test data, not a real person's resume.</span>
              </label>
              <button
                className="btn primary full"
                disabled={!config || Boolean(pending) || !synthetic}
                type="submit"
              >
                {pending === 'intake' ? 'Capturing evidence…' : 'Capture & screen evidence'}
                <ArrowRight size={15} />
              </button>
            </form>
          </section>
          <section className="panel lab-records">
            <h2>
              Saved lab applications <span className="count">{apps.length}</span>
            </h2>
            {apps.length === 0 ? (
              <p>No records yet. Start with a synthetic scenario.</p>
            ) : (
              apps.map((a) => (
                <button
                  className={a.id === current?.id ? 'selected' : ''}
                  key={a.id}
                  onClick={() => void choose(a)}
                  disabled={Boolean(pending)}
                >
                  <span className="avatar green">
                    {a.name
                      .split(' ')
                      .map((s) => s[0])
                      .slice(0, 2)
                      .join('')}
                  </span>
                  <div>
                    <strong>{a.name}</strong>
                    <small>
                      {a.interview_approved ? 'Interview approved' : 'Human review pending'} · v
                      {a.version}
                    </small>
                  </div>
                  <ChevronRight size={15} />
                </button>
              ))
            )}
          </section>
        </aside>
        <div className="lab-workflow">
          {!current ? (
            <section className="panel lab-empty">
              <span className="lab-empty-icon">
                <ShieldCheck size={36} />
              </span>
              <h2>The source comes first.</h2>
              <p>
                Capture a resume to see criterion-level screening, inspect source lines, generate
                grounded drafts, and explicitly approve the next step.
              </p>
              <div>
                <span>No candidate ranking</span>
                <span>No automatic rejection</span>
                <span>No hidden calendar writes</span>
              </div>
            </section>
          ) : (
            <>
              <section className="panel lab-context">
                <span className="eyebrow">
                  {config?.job.title ?? 'Python Backend Engineer'} · REQUIREMENTS V1
                </span>
                <h2>{current.name}</h2>
                <p>
                  Source fingerprint <code>{current.source_hash.slice(0, 20)}…</code> · Application
                  v{current.version}
                </p>
                <details open={Boolean(activeSource)}>
                  <summary>
                    Inspect immutable source lines <FileText size={13} />
                  </summary>
                  <div className="lab-source">
                    {current.evidence.map((line) => (
                      <p
                        id={`source-${line.id}`}
                        className={line.id === activeSource ? 'highlight' : ''}
                        key={line.id}
                      >
                        <b>{line.id}</b>
                        <span>{line.text}</span>
                      </p>
                    ))}
                  </div>
                </details>
              </section>
              <section className="panel lab-step">
                <div className="lab-step-title">
                  <span className="step-number">02</span>
                  <div>
                    <h2>Minimum criteria, not a candidate score</h2>
                    <p>Deterministic checks · no LLM decision-making</p>
                  </div>
                </div>
                {current.screening.map((result) => (
                  <div className="lab-criterion" key={result.criterion_id}>
                    <div>
                      <strong>{result.label}</strong>
                      <span
                        className={
                          'badge ' +
                          (result.status === 'PASS'
                            ? 'lab-pass'
                            : result.status === 'FAIL'
                              ? 'lab-fail'
                              : 'amber')
                        }
                      >
                        {result.status.replaceAll('_', ' ')}
                      </span>
                    </div>
                    <p>{result.explanation}</p>
                    {citations(result.citations)}
                  </div>
                ))}
                <div className="form-note">
                  A failed criterion never changes the hiring stage. Missing or conflicting
                  information stays visible for human review. Exact keyword evidence does not verify
                  proficiency.
                </div>
              </section>
              <section className="panel lab-step">
                <div className="lab-step-title">
                  <span className="step-number">03</span>
                  <div>
                    <h2>Grounded evidence summary</h2>
                    <p>Real hosted model → strict schema → citation checks → human review</p>
                  </div>
                </div>
                {!current.summary ? (
                  <>
                    <p className="lab-copy">
                      Generate a draft from this source snapshot only. If the provider fails or
                      citations do not match, no output is accepted.
                    </p>
                    <button
                      className="btn primary"
                      disabled={Boolean(pending)}
                      onClick={() =>
                        void action(
                          'summary',
                          `${base}/artifacts/summary`,
                          {},
                          'Model summary passed schema and exact citation checks. Human semantic review still required.',
                        )
                      }
                    >
                      <Sparkles size={15} />
                      {pending === 'summary'
                        ? 'Validating model output…'
                        : 'Generate evidence summary'}
                    </button>
                  </>
                ) : (
                  <>
                    <span className="badge amber">{current.summary.status}</span>
                    {'claims' in current.summary.content &&
                      current.summary.content.claims.map((claim, i) => (
                        <div className="lab-claim" key={i}>
                          <p>{claim.text}</p>
                          {citations(claim.citations)}
                        </div>
                      ))}
                    {'unknowns' in current.summary.content && (
                      <div className="lab-unknowns">
                        <strong>Unknowns and limitations</strong>
                        <ul>
                          {current.summary.content.unknowns.map((u, i) => (
                            <li key={i}>{u}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <label className="lab-label">
                      Artifact review note
                      <textarea
                        value={artifactNote}
                        onChange={(e) => setArtifactNote(e.target.value)}
                        minLength={10}
                        maxLength={1500}
                        placeholder="Confirm which assertions you checked against the source, and note any concerns."
                      />
                    </label>
                    {artifactReview('summary')}
                    <small className="lab-metadata">
                      Prompt {String(current.summary.metadata.prompt_version)} ·{' '}
                      {String(current.summary.metadata.model)} · Source{' '}
                      {current.summary.source_hash.slice(0, 12)}…
                    </small>
                  </>
                )}
              </section>
              <section className="panel lab-step">
                <div className="lab-step-title">
                  <span className="step-number">04</span>
                  <div>
                    <h2>Human owns the next step</h2>
                    <p>This approval never rewrites the screening results</p>
                  </div>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void action(
                      'human-review',
                      `${base}/review`,
                      { note: review, approve_interview: approveInterview },
                      'Human review recorded. Any previous calendar approval was invalidated.',
                    );
                  }}
                >
                  <label>
                    Recruiter reasoning
                    <textarea
                      required
                      minLength={10}
                      maxLength={1500}
                      value={review}
                      onChange={(e) => setReview(e.target.value)}
                      placeholder="Explain your review of criteria, unknowns, and evidence. Manual review is possible even if AI is unavailable."
                    />
                  </label>
                  <label className="lab-checkbox">
                    <input
                      type="checkbox"
                      checked={approveInterview}
                      onChange={(e) => setApproveInterview(e.target.checked)}
                    />
                    <span>
                      I explicitly approve this synthetic application for interview planning.
                    </span>
                  </label>
                  <button className="btn secondary" type="submit" disabled={Boolean(pending)}>
                    <ShieldCheck size={15} />
                    Record human decision
                  </button>
                </form>
                {Boolean(current.interview_approved) && (
                  <div className="lab-approved">
                    <CheckCircle2 size={15} />
                    Interview planning approved by local demo recruiter
                  </div>
                )}
              </section>
              <section className="panel lab-step">
                <div className="lab-step-title">
                  <span className="step-number">05</span>
                  <div>
                    <h2>Find a shared interview slot</h2>
                    <p>
                      45 minutes · deterministic interval intersection · human-entered availability
                    </p>
                  </div>
                </div>
                <div className="form-note">
                  <CalendarDays size={18} />
                  No calendar provider is connected. Ask the candidate and interviewer for
                  availability manually; these sample windows are synthetic. Approval creates a
                  downloadable tentative calendar file, not a booked event.
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void action(
                      'slot',
                      `${base}/slot`,
                      {
                        timezone: zone,
                        candidate_windows: [{ start: candidateStart, end: candidateEnd }],
                        interviewer_windows: [{ start: panelStart, end: panelEnd }],
                      },
                      'Shared slot proposed. Review the exact date, time and timezone before approval.',
                    );
                  }}
                >
                  <label>
                    Display timezone (IANA)
                    <input
                      value={zone}
                      onChange={(e) => setZone(e.target.value)}
                      required
                      placeholder="Asia/Kolkata"
                    />
                  </label>
                  <div className="form-grid">
                    <label>
                      Candidate start (ISO with offset)
                      <input
                        value={candidateStart}
                        onChange={(e) => setCandidateStart(e.target.value)}
                        required
                      />
                    </label>
                    <label>
                      Candidate end (ISO with offset)
                      <input
                        value={candidateEnd}
                        onChange={(e) => setCandidateEnd(e.target.value)}
                        required
                      />
                    </label>
                    <label>
                      Interviewer start (ISO with offset)
                      <input
                        value={panelStart}
                        onChange={(e) => setPanelStart(e.target.value)}
                        required
                      />
                    </label>
                    <label>
                      Interviewer end (ISO with offset)
                      <input
                        value={panelEnd}
                        onChange={(e) => setPanelEnd(e.target.value)}
                        required
                      />
                    </label>
                  </div>
                  <button
                    className="btn secondary"
                    disabled={!current.interview_approved || Boolean(pending)}
                    type="submit"
                  >
                    Find shared 45-minute slot
                  </button>
                </form>
                {current.slot && (
                  <div className="lab-slot">
                    <strong>{formatTime(current.slot.start, current.slot.timezone)}</strong>
                    <p>
                      to {formatTime(current.slot.end, current.slot.timezone)} ·{' '}
                      {current.slot.timezone}
                    </p>
                    <span className="badge amber">
                      {current.calendar_approved
                        ? 'APPROVED DRAFT — NOT BOOKED'
                        : 'PROPOSED — NOT BOOKED'}
                    </span>
                    <small>
                      Payload {current.slot.payload_digest.slice(0, 18)}… · changing the slot
                      invalidates approval
                    </small>
                    {!current.calendar_approved ? (
                      <>
                        <label className="lab-label">
                          Calendar approval note
                          <textarea
                            value={approval}
                            onChange={(e) => setApproval(e.target.value)}
                            minLength={10}
                            maxLength={1000}
                            placeholder="I checked the date, time and timezone. I approve a local draft only."
                          />
                        </label>
                        <button
                          className="btn primary"
                          disabled={Boolean(pending) || approval.trim().length < 10}
                          onClick={() =>
                            void action(
                              'approve-slot',
                              `${base}/slot/approve`,
                              {
                                payload_digest: current.slot!.payload_digest,
                                approval_note: approval,
                              },
                              'Exact draft approved. No event created or invitation sent.',
                            )
                          }
                        >
                          <CheckCircle2 size={15} />
                          Approve exact calendar draft
                        </button>
                      </>
                    ) : (
                      <a
                        className="btn primary"
                        href={`/api/v1/challenge${base}/calendar.ics`}
                        download
                      >
                        <ExternalLink size={15} />
                        Download tentative calendar (.ics)
                      </a>
                    )}
                  </div>
                )}
              </section>
              <section className="panel lab-step">
                <div className="lab-step-title">
                  <span className="step-number">06</span>
                  <div>
                    <h2>Structured interview pack</h2>
                    <p>45-minute plan · three competencies · evidence-linked questions</p>
                  </div>
                </div>
                <div className="lab-agenda">
                  <span>5 min · introduction</span>
                  <span>30 min · competency questions</span>
                  <span>5 min · candidate questions</span>
                  <span>5 min · closing & notes</span>
                </div>
                {!current.pack ? (
                  <>
                    <p className="lab-copy">
                      The model creates draft questions and anchored rubrics, not ratings or a
                      hiring verdict. Human interview approval is required.
                    </p>
                    <button
                      className="btn primary"
                      disabled={!current.interview_approved || Boolean(pending)}
                      onClick={() =>
                        void action(
                          'pack',
                          `${base}/artifacts/pack`,
                          {},
                          'Pack passed schema, competency coverage and citation checks. Human review required.',
                        )
                      }
                    >
                      <Sparkles size={15} />
                      {pending === 'pack'
                        ? 'Validating interview pack…'
                        : 'Generate structured pack'}
                    </button>
                  </>
                ) : (
                  <>
                    <span className="badge amber">{current.pack.status}</span>
                    {'questions' in current.pack.content &&
                      current.pack.content.questions.map((q, i) => (
                        <div className="lab-question" key={i}>
                          <span className="eyebrow">{q.competency}</span>
                          <h3>
                            {i + 1}. {q.question}
                          </h3>
                          {citations(q.citations)}
                          <div>
                            <strong>Anchored rubric</strong>
                            <p>{q.rubric}</p>
                          </div>
                        </div>
                      ))}
                    <label className="lab-label">
                      Pack review note
                      <textarea
                        value={artifactNote}
                        onChange={(e) => setArtifactNote(e.target.value)}
                        maxLength={1500}
                        placeholder="Review relevance, source support and rubric quality before using this pack."
                      />
                    </label>
                    {artifactReview('pack')}
                    <button
                      className="btn secondary"
                      onClick={() => {
                        const a = document.createElement('a');
                        a.href = URL.createObjectURL(
                          new Blob(
                            [
                              JSON.stringify(
                                {
                                  candidate: current.name,
                                  source_hash: current.source_hash,
                                  pack: current.pack,
                                },
                                null,
                                2,
                              ),
                            ],
                            { type: 'application/json' },
                          ),
                        );
                        a.download = 'talvora-interview-pack.json';
                        a.click();
                        URL.revokeObjectURL(a.href);
                      }}
                    >
                      <FileText size={15} />
                      Export draft pack JSON
                    </button>
                  </>
                )}
              </section>
              <section className="panel lab-step">
                <div className="lab-step-title">
                  <span className="step-number">07</span>
                  <div>
                    <h2>Trace the harness</h2>
                    <p>
                      Persistent operations and audit events · local demo actor, not verified
                      identity
                    </p>
                  </div>
                </div>
                <div className="lab-trace">
                  {events?.operations.map((op) => (
                    <details key={op.id}>
                      <summary>
                        <span
                          className={'badge ' + (op.status === 'SUCCEEDED' ? 'lab-pass' : 'amber')}
                        >
                          {op.status}
                        </span>
                        {op.task}
                        <code>{op.id.slice(0, 8)}</code>
                      </summary>
                      <pre>{JSON.stringify(op.details, null, 2)}</pre>
                    </details>
                  ))}
                  {events?.audit.map((event) => (
                    <details key={event.id}>
                      <summary>
                        <ShieldCheck size={13} />
                        {event.action}
                        <small>{new Date(event.created_at).toLocaleTimeString()}</small>
                      </summary>
                      <pre>{JSON.stringify({ actor: event.actor, ...event.details }, null, 2)}</pre>
                    </details>
                  ))}
                </div>
                <p className="lab-metadata">
                  Operation IDs, prompt hashes, artifact fingerprints and provider token usage are
                  recorded where returned. No model chain-of-thought is requested or exposed.
                </p>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
