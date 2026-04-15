import { useMemo, useState } from 'react';
import { useAppState } from '../context/AppContext.jsx';
import { formatINR, todayDate } from '../utils/index.js';

export default function AnalyticsPage() {
  const { profileComplete, analysis } = useAppState();

  if (!profileComplete || !analysis) {
    return (
      <div>
        <div className="page-head">
          <div>
            <h1>Portfolio Analytics</h1>
            <p>Core financial ratios and AI model summary</p>
          </div>
        </div>
        <div className="banner warning">
          <span>🔒</span>
          <span>Complete your financial profile to unlock detailed portfolio analytics.</span>
        </div>
      </div>
    );
  }

  const score = analysis?.score || 0;
  const scoreColor = score >= 80 ? '#10b981' : score >= 60 ? '#2563eb' : score >= 40 ? '#f59e0b' : '#ef4444';

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Portfolio Analytics</h1>
          <p>Core financial ratios, health metrics, and model intelligence</p>
        </div>
        <div className="page-head-actions">
          <span className="card-badge" style={{ fontSize: 13, padding: '6px 16px' }}>
            📊 Model Snapshot
          </span>
        </div>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="stat-card">
          <div className="stat-label">Health Score</div>
          <div className="stat-value" style={{ color: scoreColor }}>{score}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Annual Income</div>
          <div className="stat-value">{formatINR(analysis?.annualIncome || 0)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Investable Limit</div>
          <div className="stat-value">{formatINR(analysis?.investable || 0)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Emergency Target</div>
          <div className="stat-value">{formatINR(analysis?.emergencyFund || 0)}</div>
        </div>
      </div>

      <div className="stats-grid split-2">
        <div className="card">
          <div className="card-header">
            <h3>📈 Core Ratios</h3>
            <span className="card-badge">Benchmarks</span>
          </div>
          <div className="bars-wrap">
            <div className="bars-row">
              <span>Savings Ratio</span>
              <div className="bar-track tall">
                <div className={`bar-fill ${(analysis?.savingsRatio || 0) >= 0.2 ? 'ok' : 'warn'}`} style={{ width: `${Math.min(Math.round((analysis?.savingsRatio || 0) * 100), 100)}%` }} />
              </div>
              <span style={{ color: (analysis?.savingsRatio || 0) >= 0.2 ? '#10b981' : '#f59e0b' }}>
                {Math.round((analysis?.savingsRatio || 0) * 100)}%
              </span>
            </div>
            <div className="bars-row">
              <span>Expense Ratio</span>
              <div className="bar-track tall">
                <div className={`bar-fill ${(analysis?.expenseRatio || 0) <= 0.6 ? 'ok' : 'danger'}`} style={{ width: `${Math.min(Math.round((analysis?.expenseRatio || 0) * 100), 100)}%` }} />
              </div>
              <span style={{ color: (analysis?.expenseRatio || 0) <= 0.6 ? '#10b981' : '#ef4444' }}>
                {Math.round((analysis?.expenseRatio || 0) * 100)}%
              </span>
            </div>
            <div className="bars-row">
              <span>Emergency Ratio</span>
              <div className="bar-track tall">
                <div className={`bar-fill ${(analysis?.invested || 0) >= (analysis?.emergencyFund || 1) ? 'ok' : 'warn'}`} style={{ width: `${Math.min(Math.round(((analysis?.invested || 0) / (analysis?.emergencyFund || 1)) * 100), 100)}%` }} />
              </div>
              <span>
                {Math.round(((analysis?.invested || 0) / (analysis?.emergencyFund || 1)) * 100)}%
              </span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>🧭 Risk & Life Stage Profile</h3>
          </div>
          <div className="report-meta">
            <div className="report-meta-item">
              <span>Risk Classification</span>
              <strong>{analysis?.riskClassification || analysis?.riskProfile?.label || '—'}</strong>
            </div>
            <div className="report-meta-item">
              <span>Life Stage Focus</span>
              <strong>{analysis?.lifeStageClassification || analysis?.lifeStage?.label || '—'}</strong>
            </div>
            <div className="report-meta-item">
              <span>Emergency Status</span>
              <strong>
                <span className={`chip ${analysis?.emergencyFundStatus === 'healthy' ? 'active' : ''}`} style={{ padding: '2px 8px', fontSize: 10 }}>
                  {analysis?.emergencyFundStatus?.toUpperCase() || '—'}
                </span>
              </strong>
            </div>
            <div className="report-meta-item">
              <span>Surplus Strategy</span>
              <strong>{formatINR(analysis?.investmentCapacity || 0)}</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>🧠 AI Model Introspection</h3>
          <span className="card-badge" style={{ background: '#f3e8ff', color: '#7c3aed' }}>Internal Params</span>
        </div>
        <div className="ai-snapshot" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginTop: 0 }}>
          <div className="ai-tile">
            <div className="ai-tile-label" style={{ marginBottom: 4 }}>Model Version</div>
            <div className="ai-tile-value" style={{ fontSize: 16 }}>{analysis?.aiModel?.modelVersion || 'N/A'}</div>
          </div>
          <div className="ai-tile">
            <div className="ai-tile-label" style={{ marginBottom: 4 }}>Predicted Segment</div>
            <div className="ai-tile-value" style={{ fontSize: 16 }}>{analysis?.aiModel?.segment?.id || '—'}</div>
          </div>
          <div className="ai-tile">
            <div className="ai-tile-label" style={{ marginBottom: 4 }}>Confidence Score</div>
            <div className="ai-tile-value" style={{ fontSize: 16 }}>{Math.round((analysis?.aiModel?.confidence || 0) * 100)}%</div>
          </div>
          <div className="ai-tile">
            <div className="ai-tile-label" style={{ marginBottom: 4 }}>Projected Delta</div>
            <div className="ai-tile-value" style={{ fontSize: 16, color: '#10b981' }}>+{analysis?.aiModel?.projectedScoreDelta || 0} pts</div>
          </div>
          
          <div className="ai-tile" style={{ gridColumn: '1/-1', background: '#f8fafc', borderColor: '#e2e8f0', textAlign: 'left' }}>
            <div className="ai-tile-label" style={{ marginBottom: 8, color: '#64748b' }}>Segment Description</div>
            <div style={{ fontSize: 14, fontWeight: 500 }}>
              {analysis?.aiModel?.segment?.description || 'No description available for the current segment.'}
            </div>
            {analysis?.aiModel?.segment?.id === 'balanced-builder' && (
               <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 8 }}>
                 Recommendation: Optimize tax savings (ELSS) and incrementally scale up equity mutual funds using the recommended SIP targets. 
               </p>
            )}
            {analysis?.aiModel?.segment?.id === 'growth-accelerator' && (
               <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 8 }}>
                 Recommendation: Capitalize on strong surplus. Expand into aggressive mid-cap indices and lock away long term thematic investments.
               </p>
            )}
             {analysis?.aiModel?.segment?.id === 'recovery-planner' && (
               <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 8 }}>
                 Recommendation: Focus heavily on cost control and achieving 6-months emergency runway. SIPs should prioritize stable debt and flexi-caps.
               </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
