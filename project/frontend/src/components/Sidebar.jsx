const navItems = [
  { id: 'dashboard',        label: 'Dashboard',          icon: '📊' },
  { id: 'profile',          label: 'Financial Profile',  icon: '👤' },
  { id: 'recommendations',  label: 'AI Recommendations', icon: '🤖' },
  { id: 'planner',          label: 'Investment Planner',  icon: '📈' },
  { id: 'analytics',        label: 'Reports & Analytics', icon: '📉' },
  { id: 'goals',            label: 'Goal Planning',       icon: '🎯' },
  { id: 'advisor',          label: 'AI Advisor Chat',     icon: '💬' },
  { id: 'reports',          label: 'Reports',             icon: '📋' },
];

export default function Sidebar({ activePage, setActivePage, profileName }) {
  return (
    <aside className="sidebar">
      <div className="logo-block">
        <div className="logo-icon">💹</div>
        <div>
          <div className="logo-title">FinWise AI</div>
          <div className="logo-sub">Intelligent Advisory</div>
        </div>
      </div>

      <div className="nav-section-label">Navigation</div>

      <nav className="nav-list">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-btn ${activePage === item.id ? 'active' : ''}`}
            onClick={() => setActivePage(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="sidebar-user">
        <div className="sidebar-user-inner">
          <div className="avatar">{(profileName || 'G')[0].toUpperCase()}</div>
          <div>
            <div className="user-name">{profileName || 'Guest User'}</div>
            <div className="user-role">Investor</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
