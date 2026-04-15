import { useAppState } from '../context/AppContext.jsx';
import { CircularScore, ComparisonBars } from '../components/charts/index.js';
import { formatINR, todayDate } from '../utils/index.js';

export default function DashboardPage({ setActivePage }) {
  const { profile, profileComplete, analysis, recommendations } = useAppState();

  const score      = analysis?.healthScore ?? analysis?.score ?? 0;
  const income     = analysis?.income ?? 0;
  const expenses   = analysis?.expenses ?? 0;
  const savings    = analysis?.savings ?? 0;
  const surplus    = analysis?.monthlySurplus ?? 0;
  const emergency  = analysis?.emergencyFund ?? 0;
  const savingsRatio  = analysis?.savingsRatio ?? 0;
  const expenseRatio  = analysis?.expenseRatio ?? 0;

  const scoreColor = score >= 80 ? '#10b981' : score >= 60 ? '#2563eb' : score >= 40 ? '#f59e0b' : '#ef4444';
  const scoreLabel = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Needs Work';

  const incomeVsExpense = [
    { label: 'Income',   value: income,   displayValue: formatINR(income),   color: 'linear-gradient(90deg,#2563eb,#3b82f6)' },
    { label: 'Expenses', value: expenses, displayValue: formatINR(expenses), color: 'linear-gradient(90deg,#f59e0b,#f97316)' },
    { label: 'Savings',  value: savings,  displayValue: formatINR(savings),  color: 'linear-gradient(90deg,#10b981,#34d399)' },
  ];

  const statCards = [
    { label: 'Financial Score',   value: `${score}/100`,      icon: '⭐', bg: '#eff5ff', color: '#2563eb' },
    { label: 'Monthly Income',    value: formatINR(income),   icon: '💰', bg: '#d1fae5', color: '#059669' },
    { label: 'Monthly Expenses',  value: formatINR(expenses), icon: '💳', bg: '#fef3c7', color: '#d97706' },
    { label: 'Monthly Savings',   value: formatINR(savings),  icon: '🏦', bg: '#eff5ff', color: '#7c3aed' },
    { label: 'Monthly Surplus',   value: formatINR(surplus),  icon: '📈', bg: '#d1fae5', color: '#059669' },
    { label: 'Emergency Fund',    value: formatINR(emergency),icon: '🛡️', bg: '#fee2e2', color: '#dc2626' },
  ];

  return (
    <div>
      {/* Page Header */}
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p>
            {profile?.name ? `Good Evening, ${profile.name}` : 'Welcome to FinWise AI'} &nbsp;·&nbsp; {todayDate()}
          </p>
        </div>
        <div className="page-head-actions">
          <button className="btn primary" onClick={() => setActivePage('profile')}>
            {profileComplete ? '✏️ Update Profile' : '🚀 Setup Profile'}
          </button>
        </div>
      </div>

      {/* Welcome Banner */}
      {!profileComplete && (
        <div className="banner">
          <span>🎉</span>
          <span>Welcome to FinWise AI! Complete your financial profile to unlock AI analysis, personalized recommendations, and insights.</span>
          <button className="btn primary sm" onClick={() => setActivePage('profile')}>Get Started</button>
        </div>
      )}

      {/* Stat Cards */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        {statCards.map((s) => (
          <div className="stat-card" key={s.label}>
            <div className="stat-label">
              <span className="stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</span>
              {s.label}
            </div>
            <div className="stat-value">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Score + Income vs Expense */}
      <div className="stats-grid split-2">
        <div className="card">
          <div className="card-header">
            <h3>Financial Health Score</h3>
            <span className="card-badge" style={{ background: scoreColor + '20', color: scoreColor }}>{scoreLabel}</span>
          </div>
          <div className="score-panel">
            <CircularScore value={score} label="Financial Health" color={scoreColor} />
            <div style={{ flex: 1 }}>
              <div className="metric-line">
                <span>Savings Ratio</span>
                <strong>{Math.round(savingsRatio * 100)}%</strong>
              </div>
              <div className="metric-line">
                <span>Expense Ratio</span>
                <strong>{Math.round(expenseRatio * 100)}%</strong>
              </div>
              <div className="metric-line">
                <span>Investment Capacity</span>
                <strong>{formatINR(analysis?.investmentCapacity || surplus)}</strong>
              </div>
              <div className="metric-line">
                <span>Risk Profile</span>
                <strong>{analysis?.riskClassification || 'N/A'}</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Income vs Expenses</h3>
            <span className="card-badge">Monthly</span>
          </div>
          <ComparisonBars items={incomeVsExpense} />
        </div>
      </div>

      {/* Savings Insights */}
      <div className="card">
        <div className="card-header">
          <h3>💡 Savings Insights</h3>
        </div>
        <div>
          <div className="savings-insight-row">
            <div className="savings-insight-icon" style={{ background: '#eff5ff', color: '#2563eb' }}>📊</div>
            <div>
              <strong>Are you saving enough?</strong>
              <p>
                Your current savings ratio is <strong>{Math.round(savingsRatio * 100)}%</strong>.
                A healthy benchmark is 20% minimum and 30% target. {savingsRatio >= 0.3 ? '✅ Great job!' : savingsRatio >= 0.2 ? '🟡 Getting there!' : '🔴 Needs improvement.'}
              </p>
            </div>
          </div>
          <div className="savings-insight-row">
            <div className="savings-insight-icon" style={{ background: '#fee2e2', color: '#dc2626' }}>🛡️</div>
            <div>
              <strong>Emergency Safety Level</strong>
              <p>
                Recommended emergency corpus is <strong>{formatINR(emergency)}</strong> (6 months of expenses). Keep this liquid and separate from investments.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* AI Recommendation Summary */}
      <div className="card">
        <div className="card-header">
          <h3>🤖 AI Recommendation Summary</h3>
          {recommendations.length > 0 && (
            <span className="card-badge">{recommendations.length} Active</span>
          )}
        </div>
        {recommendations.length === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>No recommendations yet. Submit your profile to generate AI recommendations.</p>
        ) : (
          <div className="list">
            {recommendations.slice(0, 3).map((item) => (
              <div key={item.id} className="list-item">
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.reason}</p>
                  <div className="meta-row" style={{ marginTop: 8 }}>
                    <span className="meta-tag">⚠️ {item.riskLevel || 'Medium'}</span>
                    <span className="meta-tag">📈 {item.expectedReturn || item.returnRange || 'N/A'}</span>
                    <span className="meta-tag">🕐 {item.timeHorizon || item.horizon || 'N/A'}</span>
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--brand)' }}>
                    {typeof item.amount === 'number' ? formatINR(item.amount) : '—'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
