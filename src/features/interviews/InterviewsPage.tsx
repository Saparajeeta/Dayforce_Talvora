import { CalendarDays, X, ShieldCheck, Clock3 } from 'lucide-react';
import type { Workspace } from '../../app/useWorkspace';

export function InterviewsPage({
  workspace,
}: {
  workspace: Pick<Workspace, 'page' | 'meetings' | 'saveMeetings' | 'flash'>;
}) {
  const { page, meetings, saveMeetings, flash } = workspace;
  return (
    <>
      {' '}
      {page === 'Interviews' && (
        <>
          <div className="info-banner">
            <ShieldCheck size={20} />
            <div>
              <strong>Planning mode. Nothing is sent automatically.</strong>
              <p>
                These are local interview drafts. Google Calendar, availability checks, invitations,
                and real bookings are not connected.
              </p>
            </div>
          </div>
          <section className="panel">
            <div className="section-top">
              <div>
                <h2>Interview plans</h2>
                <p>All dates shown in Asia/Kolkata.</p>
              </div>
              <CalendarDays size={22} />
            </div>
            {meetings.map((m, i) => (
              <div className="meeting" key={i}>
                <div className="date-tile">
                  <small>
                    {new Date(m.date + 'T12:00').toLocaleDateString('en', { month: 'short' })}
                  </small>
                  <strong>{new Date(m.date + 'T12:00').getDate()}</strong>
                </div>
                <div className="meeting-person">
                  <h3>{m.name}</h3>
                  <p>{m.role} · Structured conversation</p>
                  <small>
                    <Clock3 size={13} /> {m.time} IST · 45 minutes
                  </small>
                </div>
                <span className="badge neutral">{m.status}</span>
                <button
                  className="icon-btn"
                  aria-label={'Delete draft for ' + m.name}
                  onClick={() => {
                    const next = meetings.filter((_, idx) => i !== idx);
                    if (!saveMeetings(next)) return;
                    flash('Draft removed. No calendar event was cancelled.');
                  }}
                >
                  <X size={17} />
                </button>
              </div>
            ))}
          </section>
        </>
      )}{' '}
    </>
  );
}
