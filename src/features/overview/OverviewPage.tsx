import {
  BriefcaseBusiness,
  Users,
  CalendarDays,
  ArrowUpRight,
  ArrowRight,
  FileText,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { Workspace } from '../../app/useWorkspace';

export function OverviewPage({
  workspace,
}: {
  workspace: Pick<
    Workspace,
    'page' | 'candidates' | 'jobs' | 'meetings' | 'setSearch' | 'setFilter' | 'nav' | 'needs'
  >;
}) {
  const { page, candidates, jobs, meetings, setSearch, setFilter, nav, needs } = workspace;
  return (
    <>
      {' '}
      {page === 'Overview' && (
        <>
          <div className="stats">
            {[
              {
                label: 'Open jobs',
                n: jobs.filter((j) => j.status === 'Open').length,
                icon: BriefcaseBusiness,
                foot: 'Across 3 departments',
                color: 'green',
              },
              {
                label: 'Active candidates',
                n: candidates.filter((c) => !['Hired', 'Rejected'].includes(c.stage)).length,
                icon: Users,
                foot: 'People in your pipeline',
                color: 'blue',
              },
              {
                label: 'Awaiting review',
                n: needs,
                icon: FileText,
                foot: 'Your attention makes a difference',
                color: 'orange',
              },
              {
                label: 'Interview drafts',
                n: meetings.length,
                icon: CalendarDays,
                foot: 'Awaiting provider connection',
                color: 'purple',
              },
            ].map((s) => (
              <div className="stat" key={s.label}>
                <div className="stat-top">
                  {s.label}
                  <span className={'stat-icon ' + s.color}>
                    <s.icon size={18} />
                  </span>
                </div>
                <div className="stat-number">
                  {String(s.n).padStart(2, '0')}
                  <span>
                    <ArrowUpRight size={17} />
                  </span>
                </div>
                <small>{s.foot}</small>
              </div>
            ))}
          </div>
          <div className="overview-grid">
            <section className="panel pipeline">
              <div className="section-top">
                <div>
                  <h2>Hiring pipeline</h2>
                  <p>A little perspective on your progress.</p>
                </div>
                <select
                  aria-label="Pipeline job"
                  onChange={(e) => {
                    if (e.target.value !== 'All jobs') {
                      nav('Candidates');
                      setFilter('All stages');
                      setSearch(e.target.value);
                    }
                  }}
                >
                  <option>All jobs</option>
                  {jobs.map((j) => (
                    <option key={j.title}>{j.title}</option>
                  ))}
                </select>
              </div>
              <div className="funnel">
                {[
                  { label: 'Intake', color: '#b7d8cc' },
                  { label: 'Evidence review', color: '#8ebbaa' },
                  { label: 'Interview', color: '#58977f' },
                  { label: 'Decision', color: '#286b53' },
                ].map((s, i) => {
                  const count = candidates.filter((c) => c.stage === s.label).length;
                  return (
                    <button
                      key={s.label}
                      onClick={() => {
                        nav('Candidates');
                        setFilter(s.label);
                      }}
                      className="funnel-col"
                    >
                      <span className="bar-number">{count}</span>
                      <div
                        className="bar"
                        style={{ height: 70 + count * 22 - i * 4, background: s.color }}
                      >
                        <span>{String(i + 1).padStart(2, '0')}</span>
                      </div>
                      <strong>{s.label}</strong>
                      <small>
                        {i === 0
                          ? 'New applications'
                          : i === 1
                            ? 'Context & criteria'
                            : i === 2
                              ? 'Meet the person'
                              : 'Human-led outcomes'}
                      </small>
                    </button>
                  );
                })}
              </div>
              <div className="pipeline-foot">
                <ShieldCheck size={14} />
                Every stage change stays in human hands.
              </div>
            </section>
            <section className="attention">
              <div className="attention-heading">
                <span className="spark">
                  <Sparkles size={19} />
                </span>
                <span>NEEDS YOUR ATTENTION</span>
              </div>
              <h2>
                Small actions.
                <br />
                Meaningful momentum.
              </h2>
              <p>A few things are ready for your review.</p>
              <button
                className="attention-row"
                onClick={() => {
                  nav('Candidates');
                  setFilter('Evidence review');
                }}
              >
                <div className="attention-icon">
                  <FileText size={18} />
                </div>
                <div>
                  <strong>Review candidate evidence</strong>
                  <small>{needs} profiles need a closer look</small>
                </div>
                <ArrowRight size={17} />
              </button>
              <button className="attention-row" onClick={() => nav('Interviews')}>
                <div className="attention-icon">
                  <CalendarDays size={18} />
                </div>
                <div>
                  <strong>Review interview drafts</strong>
                  <small>{meetings.length} plans · no events booked</small>
                </div>
                <ArrowRight size={17} />
              </button>
              <div className="attention-note">
                <span />
                Good decisions start with good context.
              </div>
            </section>
          </div>
        </>
      )}{' '}
    </>
  );
}
