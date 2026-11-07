import { Download } from 'lucide-react';
import type { Workspace } from '../../app/useWorkspace';

export function SettingsPage({
  workspace,
}: {
  workspace: Pick<Workspace, 'page' | 'setModal' | 'exportData'>;
}) {
  const { page, setModal, exportData } = workspace;
  return (
    <>
      {' '}
      {page === 'Settings' && (
        <section className="panel settings">
          <h2>Prototype environment</h2>
          <p>
            This workspace uses browser local storage, not a backend or a multi-tenant database. Do
            not enter real candidate information.
          </p>
          <div className="setting-line">
            <div>
              <strong>Workspace</strong>
              <p>Studio workspace · Jamie Davis · Demo recruiter</p>
            </div>
            <span className="badge neutral">Synthetic data</span>
          </div>
          <div className="setting-line">
            <div>
              <strong>Integrations</strong>
              <p>Calendar, email, authentication, document parsing, and AI are not connected.</p>
            </div>
            <span className="badge">Not connected</span>
          </div>
          <div className="setting-line">
            <div>
              <strong>Export local data</strong>
              <p>Download your synthetic workspace as JSON.</p>
            </div>
            <button className="btn secondary" onClick={exportData}>
              <Download size={16} />
              Export
            </button>
          </div>
          <div className="setting-line">
            <div>
              <strong>Reset demo workspace</strong>
              <p>Remove local changes and restore the sample records.</p>
            </div>
            <button className="btn danger" onClick={() => setModal('reset')}>
              Reset data
            </button>
          </div>
        </section>
      )}{' '}
    </>
  );
}
