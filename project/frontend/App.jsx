import { useEffect } from 'react';
import Sidebar from './src/components/Sidebar.jsx';
import { useAppState } from './src/context/AppContext.jsx';
import { usePageNavigation } from './src/hooks/usePageNavigation.js';
import DashboardPage from './src/pages/DashboardPage.jsx';
import ProfilePage from './src/pages/ProfilePage.jsx';
import RecommendationsPage from './src/pages/RecommendationsPage.jsx';
import GoalsPage from './src/pages/GoalsPage.jsx';
import AnalyticsPage from './src/pages/AnalyticsPage.jsx';
import PlannerPage from './src/pages/PlannerPage.jsx';
import AdvisorPage from './src/pages/AdvisorPage.jsx';
import ReportsPage from './src/pages/ReportsPage.jsx';

function pageFactory(page, setActivePage) {
  switch (page) {
    case 'profile':
      return <ProfilePage setActivePage={setActivePage} />;
    case 'recommendations':
      return <RecommendationsPage />;
    case 'goals':
      return <GoalsPage />;
    case 'analytics':
      return <AnalyticsPage />;
    case 'planner':
      return <PlannerPage />;
    case 'advisor':
      return <AdvisorPage />;
    case 'reports':
      return <ReportsPage />;
    default:
      return <DashboardPage setActivePage={setActivePage} />;
  }
}

export default function App() {
  const { profile, profileComplete } = useAppState();
  const { activePage, setActivePage, view } = usePageNavigation(pageFactory);

  useEffect(() => {
    if (!profileComplete && activePage !== 'profile') {
      setActivePage('profile');
    }
  }, [profileComplete, activePage, setActivePage]);

  const onboardingOnly = !profileComplete;

  return (
    <div className={`layout ${onboardingOnly ? 'onboarding-layout' : ''}`}>
      {!onboardingOnly && <Sidebar activePage={activePage} setActivePage={setActivePage} profileName={profile?.name} />}
      <main className={`content ${onboardingOnly ? 'onboarding-content' : ''}`}>
        {view}
      </main>
    </div>
  );
}

