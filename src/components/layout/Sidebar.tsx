import {
  FlaskConical,
  ChartNoAxesCombined,
  LayoutDashboard,
  BriefcaseBusiness,
  Users,
  CalendarDays,
  Settings,
  ArrowUpRight,
  ChevronDown,
  ShieldCheck,
  MoreHorizontal,
} from 'lucide-react';
import type { Workspace } from '../../app/useWorkspace';

export function Sidebar({
  workspace,
}: {
  workspace: Pick<Workspace, 'page' | 'candidates' | 'mobile' | 'flash' | 'nav'>;
}) {
  const { page, candidates, mobile, flash, nav } = workspace;
  return (
    <>
      {' '}
      <aside className={mobile ? 'sidebar visible' : 'sidebar'}>
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            nav('Overview');
          }}
        >
          <span className="brand-icon">
            t<span>✦</span>
          </span>
          talvora<span className="brand-dot">.</span>
        </a>
        <div className="workspace">
          <div className="workspace-logo">S</div>
          <div>
            <strong>Studio workspace</strong>
            <small>Talent operations</small>
          </div>
          <ChevronDown size={15} />
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav>
          {[
            [LayoutDashboard, 'Overview'],
            [FlaskConical, 'Recruiting lab'],
            [BriefcaseBusiness, 'Jobs'],
            [Users, 'Candidates'],
            [CalendarDays, 'Interviews'],
            [ChartNoAxesCombined, 'Business impact'],
          ].map(([Icon, label]) => {
            const I = Icon as typeof Users;
            return (
              <button
                className={page === label ? 'nav-item active' : 'nav-item'}
                onClick={() => nav(label as string)}
                key={label as string}
              >
                <I size={19} />
                {label as string}
                {label === 'Candidates' && <span className="nav-count">{candidates.length}</span>}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="principle">
            <ShieldCheck size={22} />
            <strong>Human-led. Evidence-backed.</strong>
            <p>Better context for every hiring decision.</p>
            <span>
              Built on trust <ArrowUpRight size={13} />
            </span>
          </div>
          <button
            className={'nav-item ' + (page === 'Settings' ? 'active' : '')}
            onClick={() => nav('Settings')}
          >
            <Settings size={19} />
            Settings
          </button>
          <button
            className="profile"
            onClick={() => flash('Local prototype workspace · no authentication connected.')}
          >
            <div className="avatar me">JD</div>
            <div>
              <strong>Jamie Davis</strong>
              <small>Recruiter · Demo</small>
            </div>
            <MoreHorizontal size={18} />
          </button>
        </div>
      </aside>{' '}
    </>
  );
}
