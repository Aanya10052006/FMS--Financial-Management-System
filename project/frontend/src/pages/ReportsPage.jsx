import { useAppState } from '../context/AppContext.jsx';
import { ComparisonBars, LineGrowthChart, PieAllocationChart } from '../components/charts/index.js';
import { formatINR, projectGrowthSeries, todayDate } from '../utils/index.js';

export default function ReportsPage() {
  const { profile, analysis, recommendations, plannerConfig } = useAppState();

  const allocation = analysis?.assetAllocation ||
    analysis?.riskProfile?.allocation ||
    { equity: 50, debt: 35, liquid: 15 };

  const allocationData = [
    { label: 'Equity', value: allocation.equity || 0, color: '#2563eb' },
    { label: 'Debt',   value: allocation.debt   || 0, color: '#10b981' },
    { label: 'Liquid', value: allocation.liquid  || 0, color: '#f59e0b' },
  ];

  const savingsBars = [
    { label: 'Income',   value: analysis?.income   || 0, displayValue: formatINR(analysis?.income   || 0), color: 'linear-gradient(90deg,#2563eb,#60a5fa)' },
    { label: 'Expenses', value: analysis?.expenses || 0, displayValue: formatINR(analysis?.expenses || 0), color: 'linear-gradient(90deg,#f59e0b,#f97316)' },
    { label: 'Savings',  value: analysis?.savings  || 0, displayValue: formatINR(analysis?.savings  || 0), color: 'linear-gradient(90deg,#10b981,#34d399)' },
  ];

  const growthSeries = projectGrowthSeries(
    plannerConfig?.monthlyInvestment || analysis?.sipRecommended || 5000,
    plannerConfig?.expectedReturn    || 11,
    plannerConfig?.duration          || 10
  );

  const metaItems = [
    { label: 'Date',             value: todayDate() },
    { label: 'Investor Name',    value: profile?.name || '—' },
    { label: 'Risk Profile',     value: analysis?.riskProfile?.label || '—' },
    { label: 'Financial Score',  value: `${analysis?.score || 0}/100` },
    { label: 'Recommended SIP',  value: formatINR(analysis?.sipRecommended || 0) },
    { label: 'Life Stage',       value: analysis?.lifeStageClassification || '—' },
  ];

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Reports & Analytics</h1>
          <p>Comprehensive financial health report for your profile</p>
        </div>
        <div className="page-head-actions">
          <span className="card-badge" style={{ fontSize: 13, padding: '6px 16px' }}>
            📋 Financial Health Report
          </span>
        </div>
      </div>

      {/* Summary stat tiles */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-label">
            <span className="stat-icon" style={{ background: '#eff5ff', color: '#2563eb' }}>⭐</span>
            Financial Score
          </div>
          <div className="stat-value">{analysis?.score || 0}<span style={{ fontSize: 14, color: 'var(--muted)', fontWeight: 600 }}>/100</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-label">
            <span className="stat-icon" style={{ background: '#d1fae5', color: '#059669' }}>📈</span>
            Recommended SIP
          </div>
          <div className="stat-value">{formatINR(analysis?.sipRecommended || 0)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">
            <span className="stat-icon" style={{ background: '#f3e8ff', color: '#7c3aed' }}>💼</span>
            Recommendations
          </div>
          <div className="stat-value">{recommendations.length} Active</div>
        </div>
      </div>

      {/* Investor Summary */}
      <div className="card">
        <div className="card-header">
          <h3>👤 Investor Summary</h3>
          <span className="card-badge">As of {todayDate()}</span>
        </div>
        <div className="report-meta">
          {metaItems.map((item) => (
            <div className="report-meta-item" key={item.label}>
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Row */}
      <div className="stats-grid split-2">
        <div className="card">
          <div className="card-header">
            <h3>🥧 Portfolio Allocation</h3>
            <span className="card-badge">{analysis?.riskProfile?.label || 'Moderate'}</span>
          </div>
          <PieAllocationChart title="Portfolio" data={allocationData} />
        </div>

        <div className="card">
          <div className="card-header">
            <h3>📊 Income vs Savings</h3>
            <span className="card-badge">Monthly</span>
          </div>
          <ComparisonBars items={savingsBars} />
        </div>
      </div>

      {/* Growth Chart */}
      <div className="card">
        <div className="card-header">
          <h3>📈 Investment Growth Projection</h3>
          <span className="card-badge">
            {plannerConfig?.duration || 10} Years
          </span>
        </div>
        <LineGrowthChart points={growthSeries} color="#10b981" />
      </div>

      {/* Recent Transactions Table Style */}
      <div className="stats-grid split-2">
        <div className="card">
          <div className="card-header">
            <h3>📋 Recommendation Summary</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {recommendations.slice(0, 5).map((rec) => (
              <div
                key={rec.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 0',
                  borderBottom: '1px solid var(--border)',
                  fontSize: 13,
                }}
              >
                <span style={{ color: 'var(--text-2)', fontWeight: 600 }}>{rec.title}</span>
                <strong style={{ color: 'var(--brand)' }}>
                  {typeof rec.amount === 'number' ? formatINR(rec.amount) : '—'}
                </strong>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>🧠 AI Model Snapshot</h3>
          </div>
          <div className="ai-snapshot" style={{ gridTemplateColumns: 'repeat(2, 1fr)', marginTop: 0 }}>
            <div className="ai-tile">
              <div className="ai-tile-value">{Math.round((analysis?.aiModel?.confidence || 0) * 100)}%</div>
              <div className="ai-tile-label">Confidence</div>
            </div>
            <div className="ai-tile">
              <div className="ai-tile-value">{analysis?.aiModel?.segment?.label || '—'}</div>
              <div className="ai-tile-label" style={{ fontSize: 10 }}>Segment</div>
            </div>
            <div className="ai-tile" style={{ gridColumn: '1/-1' }}>
              <div className="ai-tile-value" style={{ fontSize: 14 }}>
                {analysis?.aiModel?.segment?.description || 'Complete your profile for AI insights.'}
              </div>
              <div className="ai-tile-label">Segment Description</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
