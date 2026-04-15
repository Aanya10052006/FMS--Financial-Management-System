import { useState } from 'react';
import { useAppState } from '../context/AppContext.jsx';
import { formatINR } from '../utils/index.js';

export default function GoalsPage() {
  const { goals, setGoals } = useAppState();
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('');

  const addGoal = () => {
    if (!name.trim() || !targetAmount) return;

    setGoals((prev) => [
      ...prev,
      {
        id: `${Date.now()}`,
        name: name.trim(),
        targetAmount: Number(targetAmount) || 0,
        savedAmount: Number(savedAmount) || 0
      }
    ]);

    setName('');
    setTargetAmount('');
    setSavedAmount('');
  };

  const removeGoal = (id) => {
    setGoals((prev) => prev.filter((goal) => goal.id !== id));
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Goal Planning</h1>
          <p>Track your financial milestones visually with progress tracking</p>
        </div>
        <div className="page-head-actions">
           <span className="card-badge" style={{ fontSize: 13, padding: '6px 16px' }}>
            🎯 {goals.length} Goals Active
          </span>
        </div>
      </div>

      {/* Add Goal Form */}
      <div className="card form-grid compact" style={{ background: '#f8fbff' }}>
        <label>
          Goal Name
          <input
            placeholder="e.g. Dream Home Downpayment"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label>
          Target Amount (₹)
          <input
            type="number"
            placeholder="5000000"
            value={targetAmount}
            onChange={(event) => setTargetAmount(event.target.value)}
          />
        </label>
        <label>
          Already Saved (₹)
          <input
            type="number"
            placeholder="500000"
            value={savedAmount}
            onChange={(event) => setSavedAmount(event.target.value)}
          />
        </label>
        <div className="full-width" style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
          <button type="button" className="btn primary" onClick={addGoal}>
            ➕ Add Goal
          </button>
        </div>
      </div>

      {/* Active Goals Map */}
      <div className="card">
         <div className="card-header">
           <h3>Milestone Tracker</h3>
         </div>
         {goals.length === 0 && (
           <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--muted)' }}>
             <div style={{ fontSize: 40, marginBottom: 12 }}>🏁</div>
             <p>No goals added yet. Start planning by adding your first financial goal above!</p>
           </div>
         )}
         <div className="goal-group">
          {goals.map((goal) => {
            const percent = goal.targetAmount > 0 ? Math.floor((goal.savedAmount / goal.targetAmount) * 100) : 0;
            const clamped = Math.min(Math.max(percent, 0), 100);
            const isDone = clamped >= 100;
            
            return (
              <div 
                key={goal.id} 
                style={{ 
                  border: '1px solid var(--border)', 
                  borderRadius: 'var(--radius)', 
                  padding: 20,
                  background: isDone ? 'var(--ok-soft)' : '#fff',
                  borderWidth: isDone ? '2px' : '1px',
                  borderColor: isDone ? '#86efac' : 'var(--border)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 16 }}>{isDone ? '🎉 ' : ''}{goal.name}</h3>
                    <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 13 }}>
                      <strong>{formatINR(goal.savedAmount)}</strong> saved of {formatINR(goal.targetAmount)}
                    </p>
                  </div>
                  <button className="btn sm" type="button" onClick={() => removeGoal(goal.id)} style={{ color: '#ef4444', borderColor: '#fecaca', background: '#fef2f2' }}>
                    Remove
                  </button>
                </div>
                
                <div className="bar-track tall" style={{ marginBottom: 6, background: isDone ? 'rgba(255,255,255,0.5)' : '' }}>
                  <div 
                    className={`bar-fill ${isDone ? 'ok' : ''}`} 
                    style={{ width: `${clamped}%` }} 
                  />
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, color: isDone ? '#059669' : 'var(--muted)' }}>
                  <span>{clamped}% Complete</span>
                  <span>{formatINR(Math.max(0, goal.targetAmount - goal.savedAmount))} remaining</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
