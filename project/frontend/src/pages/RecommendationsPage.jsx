import { useAppState } from '../context/AppContext.jsx';
import { formatINR } from '../utils/index.js';

const typeIcons = {
  safety: '🛡️',
  sip: '📈',
  'mutual-funds': '💼',
  insurance: '🏥',
  retirement: '🏖️',
};

const typeColors = {
  safety:        { bg: '#fee2e2', color: '#dc2626' },
  sip:           { bg: '#eff5ff', color: '#2563eb' },
  'mutual-funds':{ bg: '#d1fae5', color: '#059669' },
  insurance:     { bg: '#fef3c7', color: '#d97706' },
  retirement:    { bg: '#f3e8ff', color: '#7c3aed' },
};

export default function RecommendationsPage() {
  const { profileComplete, analysis, recommendations } = useAppState();

  if (!profileComplete) {
    return (
      <div>
        <div className="page-head">
          <div>
            <h1>AI Recommendations</h1>
            <p>Personalized investment recommendations based on your profile</p>
          </div>
        </div>
        <div className="banner warning">
          <span>🔒</span>
          <span>Complete your financial profile to unlock personalized AI investment recommendations.</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Investment Recommendations</h1>
          <p>
            Risk Profile: <strong>{analysis?.riskClassification || '—'}</strong>
            &nbsp;·&nbsp;
            Recommended SIP: <strong>{formatINR(analysis?.sipRecommended || 0)}</strong>
          </p>
        </div>
        <div className="page-head-actions">
          <span className="card-badge" style={{ fontSize: 13, padding: '6px 16px' }}>
            🤖 AI Powered
          </span>
        </div>
      </div>

      {/* Summary tiles */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-label">
            <span className="stat-icon" style={{ background: '#eff5ff', color: '#2563eb' }}>📊</span>
            Health Score
          </div>
          <div className="stat-value">{analysis?.score || 0}<span style={{ fontSize: 14, color: 'var(--muted)', fontWeight: 600 }}>/100</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-label">
            <span className="stat-icon" style={{ background: '#d1fae5', color: '#059669' }}>💰</span>
            Monthly SIP
          </div>
          <div className="stat-value">{formatINR(analysis?.sipRecommended || 0)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">
            <span className="stat-icon" style={{ background: '#f3e8ff', color: '#7c3aed' }}>🎯</span>
            Recommendations
          </div>
          <div className="stat-value">{recommendations.length}</div>
        </div>
      </div>

      {/* Recommendation cards */}
      <div>
        {recommendations.map((item) => {
          const icon  = typeIcons[item.type] || '📌';
          const theme = typeColors[item.type] || { bg: '#f0f4ff', color: '#2563eb' };
          return (
            <div className="rec-card" key={item.id}>
              <div className="rec-icon" style={{ background: theme.bg, color: theme.color }}>
                {icon}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{item.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.5 }}>{item.reason}</div>
                {item.subtitle && (
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4, fontStyle: 'italic' }}>{item.subtitle}</div>
                )}
                <div className="meta-row" style={{ marginTop: 10 }}>
                  <span className="meta-tag">⚠️ {item.riskLevel || '—'}</span>
                  <span className="meta-tag">📈 {item.expectedReturn || item.returnRange || '—'}</span>
                  <span className="meta-tag">🕐 {item.timeHorizon || item.horizon || '—'}</span>
                </div>
              </div>
              <div className="rec-amount">
                <div className="rec-amount-value">
                  {typeof item.amount === 'number' ? formatINR(item.amount) : '—'}
                </div>
                <div className="rec-amount-label">Target Amount</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
