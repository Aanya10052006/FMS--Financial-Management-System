import { useMemo } from 'react';
import { useAppState } from '../context/AppContext.jsx';
import { LineGrowthChart } from '../components/charts/index.js';
import { calcSIPFutureValue, formatINR, projectGrowthSeries } from '../utils/index.js';

export default function PlannerPage() {
  const { plannerConfig, setPlannerConfig } = useAppState();

  const futureValue = useMemo(() => {
    return calcSIPFutureValue(plannerConfig.monthlyInvestment, plannerConfig.expectedReturn, plannerConfig.duration);
  }, [plannerConfig]);

  const growthSeries = useMemo(() => {
    return projectGrowthSeries(plannerConfig.monthlyInvestment, plannerConfig.expectedReturn, plannerConfig.duration);
  }, [plannerConfig]);

  const totalInvested = plannerConfig.monthlyInvestment * plannerConfig.duration * 12;
  const estimatedGain = futureValue - totalInvested;
  const gainPercent   = totalInvested > 0 ? ((estimatedGain / totalInvested) * 100).toFixed(1) : 0;

  const setField = (key, value) => {
    setPlannerConfig((prev) => ({ ...prev, [key]: Number(value) || 0 }));
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Investment Planner</h1>
          <p>Estimate your SIP corpus with dynamic future value projections</p>
        </div>
        <span className="card-badge" style={{ fontSize: 13, padding: '6px 16px' }}>
          📈 SIP Calculator
        </span>
      </div>

      {/* Summary Stat Cards */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-label">
            <span className="stat-icon" style={{ background: '#eff5ff', color: '#2563eb' }}>💸</span>
            Total Invested
          </div>
          <div className="stat-value">{formatINR(totalInvested)}</div>
          <div className="stat-change">
            <span style={{ color: 'var(--muted)', fontSize: 12 }}>
              {plannerConfig.monthlyInvestment.toLocaleString('en-IN')}/mo × {plannerConfig.duration * 12} months
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            <span className="stat-icon" style={{ background: '#d1fae5', color: '#059669' }}>🏆</span>
            Projected Corpus
          </div>
          <div className="stat-value" style={{ color: '#059669' }}>{formatINR(futureValue)}</div>
          <div className="stat-change up">↑ {gainPercent}% gain</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            <span className="stat-icon" style={{ background: '#fef3c7', color: '#d97706' }}>✨</span>
            Estimated Gain
          </div>
          <div className="stat-value" style={{ color: '#d97706' }}>{formatINR(estimatedGain)}</div>
          <div className="stat-change">
            <span style={{ color: 'var(--muted)', fontSize: 12 }}>
              at {plannerConfig.expectedReturn}% p.a.
            </span>
          </div>
        </div>
      </div>

      {/* Sliders */}
      <div className="card">
        <div className="card-header">
          <h3>⚙️ Configure Your SIP</h3>
          <span className="card-badge">Adjust sliders</span>
        </div>
        <div className="form-grid compact planner-sliders">
          <label>
            Monthly Investment (₹)
            <input
              type="range"
              min="1000"
              max="200000"
              step="500"
              value={plannerConfig.monthlyInvestment}
              onChange={(e) => setField('monthlyInvestment', e.target.value)}
            />
            <strong style={{ color: 'var(--brand)', fontSize: 18, fontWeight: 800 }}>
              {formatINR(plannerConfig.monthlyInvestment)}
            </strong>
          </label>

          <label>
            Duration (Years)
            <input
              type="range"
              min="1"
              max="30"
              step="1"
              value={plannerConfig.duration}
              onChange={(e) => setField('duration', e.target.value)}
            />
            <strong style={{ color: 'var(--brand)', fontSize: 18, fontWeight: 800 }}>
              {plannerConfig.duration} years
            </strong>
          </label>

          <label>
            Expected Return (% p.a.)
            <input
              type="range"
              min="4"
              max="18"
              step="0.5"
              value={plannerConfig.expectedReturn}
              onChange={(e) => setField('expectedReturn', e.target.value)}
            />
            <strong style={{ color: 'var(--brand)', fontSize: 18, fontWeight: 800 }}>
              {plannerConfig.expectedReturn}%
            </strong>
          </label>
        </div>
      </div>

      {/* Growth Chart */}
      <div className="card">
        <div className="card-header">
          <h3>📊 Investment Growth Projection</h3>
          <span className="card-badge">Compound Growth</span>
        </div>
        <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 16 }}>
          Future value calculated using compound growth on monthly SIP contributions at {plannerConfig.expectedReturn}% p.a. over {plannerConfig.duration} years.
        </p>
        <LineGrowthChart points={growthSeries} color="#2563eb" />
      </div>

      {/* Investment Goal Architect Banner */}
      <div className="card" style={{ background: 'linear-gradient(135deg, #1e40af 0%, #1d4ed8 50%, #2563eb 100%)', border: 'none' }}>
        <div style={{ color: '#fff' }}>
          <div style={{ fontSize: 13, fontWeight: 600, opacity: 0.75, marginBottom: 6 }}>Investment Goal Architect</div>
          <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: '-0.5px', marginBottom: 4 }}>
            {formatINR(futureValue)}
          </div>
          <div style={{ fontSize: 13, opacity: 0.8 }}>
            Projected value in {plannerConfig.duration} years · ₹{plannerConfig.monthlyInvestment.toLocaleString('en-IN')}/mo SIP
          </div>
        </div>
      </div>
    </div>
  );
}
