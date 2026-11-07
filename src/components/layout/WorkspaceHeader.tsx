import { Bell, PanelLeftClose } from 'lucide-react';
import type { Workspace } from '../../app/useWorkspace';

export function WorkspaceHeader({
  workspace,
}: {
  workspace: Pick<Workspace, 'page' | 'notice' | 'setNotice' | 'mobile' | 'setMobile' | 'needs'>;
}) {
  const { page, notice, setNotice, mobile, setMobile, needs } = workspace;
  return (
    <>
      {' '}
      <header>
        <div className="breadcrumb">
          <button
            className="mobile-toggle icon-btn"
            aria-label="Toggle navigation"
            onClick={() => setMobile(!mobile)}
          >
            <PanelLeftClose size={19} />
          </button>
          Workspace <span>/</span>
          <b>{page}</b>
        </div>
        <div className="header-right">
          <span className="demo-tag">
            <span />
            Prototype workspace
          </span>
          <button
            className="icon-btn"
            aria-label="Notifications"
            onClick={() => setNotice(!notice)}
          >
            <Bell size={19} />
            <i />
          </button>
          <div className="avatar me small">JD</div>
        </div>
        {notice && (
          <div className="notification">
            <strong>You're up to date</strong>
            <p>{needs} synthetic profiles need evidence review.</p>
            <small>No live provider notifications connected.</small>
          </div>
        )}
      </header>{' '}
    </>
  );
}
