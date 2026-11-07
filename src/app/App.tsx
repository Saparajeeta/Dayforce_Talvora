import { RecruitingLab } from '../features/recruiting-lab/RecruitingLab';
import { CheckCircle2 } from 'lucide-react';
import { BusinessImpactPage } from '../features/business-impact/BusinessImpactPage';
import { useWorkspace } from './useWorkspace';
import { Sidebar } from '../components/layout/Sidebar';
import { WorkspaceHeader } from '../components/layout/WorkspaceHeader';
import { PageHeading } from '../components/layout/PageHeading';
import { OverviewPage } from '../features/overview/OverviewPage';
import { CandidateList } from '../features/candidates/CandidateList';
import { JobsPage } from '../features/jobs/JobsPage';
import { InterviewsPage } from '../features/interviews/InterviewsPage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { WorkspaceModal } from '../components/dialogs/WorkspaceModal';
import { CandidateDrawer } from '../features/candidates/CandidateDrawer';

export function App() {
  const workspace = useWorkspace();
  const { toast, page } = workspace;
  return (
    <div className="app">
      <Sidebar workspace={workspace} />
      <div className="main">
        <WorkspaceHeader workspace={workspace} />
        <main>
          <PageHeading workspace={workspace} />
          {page === 'Overview' && (
            <div className="lab-entry">
              <div>
                <strong>Challenge use case 04 is ready to explore.</strong>
                <p>
                  Open the backend-backed workflow: evidence → screening → review → interview
                  planning → structured pack.
                </p>
              </div>
              <button className="btn primary" onClick={() => workspace.nav('Recruiting lab')}>
                Open recruiting lab →
              </button>
            </div>
          )}
          {page === 'Recruiting lab' && <RecruitingLab />}
          <OverviewPage workspace={workspace} />
          <CandidateList workspace={workspace} />
          <JobsPage workspace={workspace} />
          <InterviewsPage workspace={workspace} />
          <SettingsPage workspace={workspace} />
          {page === 'Business impact' && <BusinessImpactPage />}
          <footer>
            <div className="footer-mark">✦</div> Thoughtful hiring starts here.
            <span>Talvora · Intelligent Talent Operations</span>
          </footer>
        </main>
      </div>
      {toast && (
        <div role="status" className="toast">
          <CheckCircle2 size={18} />
          {toast}
        </div>
      )}
      <WorkspaceModal workspace={workspace} />
      <CandidateDrawer workspace={workspace} />
    </div>
  );
}
