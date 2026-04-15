import { useEffect, useMemo, useState } from 'react';
import { useAppState } from '../context/AppContext.jsx';
import { FINANCE_TOOLTIPS } from '../utils/tooltips.js';

const emptyProfile = {
  name: '',
  age: '',
  gender: '',
  maritalStatus: '',
  dependents: 0,
  occupation: '',
  income: '',
  expenses: '',
  savings: '',
  existingInvestments: '',
  riskAppetite: 'medium',
  investmentExperience: 'beginner',
  shortTermGoals: '',
  longTermGoals: '',
  retirementPlanning: false,
  customGoal: '',
  goals: []
};

const goalOptions = ['Retirement', 'Education', 'Home', 'Emergency Fund', 'Travel', 'Business'];

const stepTitles = [
  'Personal Information',
  'Financial Details',
  'Risk Profile',
  'Financial Goals',
  'Summary & Complete'
];

function sliderToRisk(value) {
  if (value <= 1) return 'low';
  if (value >= 3) return 'high';
  return 'medium';
}

function riskToSlider(value) {
  const risk = String(value || 'medium').toLowerCase();
  if (risk === 'low') return 1;
  if (risk === 'high') return 3;
  return 2;
}

function validateStep(step, form) {
  if (step === 1) {
    if (!form.name.trim()) return 'Please enter your full name.';
    if (!Number(form.age) || Number(form.age) < 18) return 'Age must be 18 or above.';
    if (!form.maritalStatus) return 'Please select marital status.';
    if (Number(form.dependents) < 0) return 'Dependents cannot be negative.';
  }

  if (step === 2) {
    if (!Number(form.income) || Number(form.income) <= 0) return 'Enter valid monthly income.';
    if (Number(form.expenses) < 0) return 'Monthly expenses cannot be negative.';
    if (Number(form.expenses) > Number(form.income)) return 'Expenses should not exceed income.';
    if (Number(form.savings) < 0) return 'Current savings cannot be negative.';
  }

  if (step === 3) {
    if (!form.riskAppetite) return 'Please choose risk appetite.';
    if (!form.investmentExperience) return 'Please select investment experience.';
  }

  if (step === 4) {
    if (!form.shortTermGoals.trim() && !form.longTermGoals.trim() && !(form.goals || []).length) {
      return 'Add at least one short-term, long-term, or custom goal.';
    }
  }

  return '';
}

function HelpTip({ text }) {
  return (
    <span className="help-tip" title={text}>
      ?
    </span>
  );
}

export default function ProfilePage({ setActivePage }) {
  const { profile, submitProfile, loading, apiError } = useAppState();
  const [form, setForm] = useState(emptyProfile);
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState('');

  const progress = useMemo(() => Math.round((step / 5) * 100), [step]);

  useEffect(() => {
    if (profile.name) {
      setForm((prev) => ({ ...prev, ...profile }));
    }
  }, [profile]);

  const onChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleGoal = (goal) => {
    setForm((prev) => {
      const goals = prev.goals || [];
      return goals.includes(goal)
        ? { ...prev, goals: goals.filter((item) => item !== goal) }
        : { ...prev, goals: [...goals, goal] };
    });
  };

  const goNext = () => {
    const error = validateStep(step, form);
    setMessage(error);
    if (!error) {
      setStep((prev) => Math.min(5, prev + 1));
    }
  };

  const goPrev = () => {
    setMessage('');
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const error = validateStep(step, form);
    setMessage(error);
    if (error) return;

    const ok = await submitProfile(form);
    if (ok) {
      setMessage('');
      setActivePage('dashboard');
    }
  };

  const riskSlider = riskToSlider(form.riskAppetite);

  const renderStep = () => {
    if (step === 1) {
      return (
        <div className="form-grid">
          <label>
            Full Name *
            <input placeholder="e.g. Ayush Kumar" value={form.name || ''} onChange={(event) => onChange('name', event.target.value)} />
          </label>
          <label>
            Age *
            <input placeholder="25" type="number" value={form.age || ''} onChange={(event) => onChange('age', event.target.value)} />
          </label>
          <label>
            Gender
            <select value={form.gender || ''} onChange={(event) => onChange('gender', event.target.value)}>
              <option value="">Prefer not to say</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </label>
          <label>
            Marital Status *
            <select value={form.maritalStatus || ''} onChange={(event) => onChange('maritalStatus', event.target.value)}>
              <option value="">Select</option>
              <option value="single">Single</option>
              <option value="married">Married</option>
              <option value="divorced">Divorced</option>
              <option value="widowed">Widowed</option>
            </select>
          </label>
          <label>
            Number of Dependents
            <input type="number" value={form.dependents || 0} onChange={(event) => onChange('dependents', event.target.value)} />
          </label>
          <label>
            Occupation
            <input placeholder="Software Engineer" value={form.occupation || ''} onChange={(event) => onChange('occupation', event.target.value)} />
          </label>
        </div>
      );
    }

    if (step === 2) {
      return (
        <div className="form-grid">
          <label>
             <span style={{ display: 'flex', alignItems: 'center' }}>Monthly Income (₹) *</span>
            <input placeholder="80000" type="number" value={form.income || ''} onChange={(event) => onChange('income', event.target.value)} />
          </label>
          <label>
            Monthly Expenses (₹) *
            <input placeholder="40000" type="number" value={form.expenses || ''} onChange={(event) => onChange('expenses', event.target.value)} />
          </label>
          <label>
            <span style={{ display: 'flex', alignItems: 'center' }}>Current Savings Balance (₹) * <HelpTip text="Liquid savings inside bank accounts" /></span>
            <input placeholder="150000" type="number" value={form.savings || ''} onChange={(event) => onChange('savings', event.target.value)} />
          </label>
          <label>
             <span style={{ display: 'flex', alignItems: 'center' }}>Current Investments Total (₹)</span>
            <input placeholder="250000" type="number" value={form.existingInvestments || ''} onChange={(event) => onChange('existingInvestments', event.target.value)} />
          </label>
        </div>
      );
    }

    if (step === 3) {
      return (
        <div className="form-grid">
          <label className="full-width">
            <span style={{ display: 'flex', alignItems: 'center' }}>Risk Appetite * <HelpTip text={FINANCE_TOOLTIPS.riskAppetite || 'Determines your equity to debt ratio exposure.'} /></span>
            <div className="slider-block" style={{ padding: '0 8px' }}>
              <input type="range" min="1" max="3" step="1" value={riskSlider} onChange={(event) => onChange('riskAppetite', sliderToRisk(Number(event.target.value)))} />
              <div className="slider-labels" style={{ margin: '8px -8px 0' }}>
                <span className={riskSlider === 1 ? 'active' : ''}>Conservative (Low)</span>
                <span className={riskSlider === 2 ? 'active' : ''}>Balanced (Med)</span>
                <span className={riskSlider === 3 ? 'active' : ''}>Aggressive (High)</span>
              </div>
            </div>
          </label>
          <label className="full-width" style={{ marginTop: 12 }}>
            Investment Experience *
            <select value={form.investmentExperience || 'beginner'} onChange={(event) => onChange('investmentExperience', event.target.value)}>
              <option value="beginner">Beginner (Little to no equity experience)</option>
              <option value="intermediate">Intermediate (Comfortable with mutual funds)</option>
              <option value="expert">Expert (Trades directly and manages portfolio)</option>
            </select>
          </label>
        </div>
      );
    }

    if (step === 4) {
      return (
        <div className="form-grid">
          <label className="full-width">
            Short-term Goals (1-3 years)
            <textarea placeholder="e.g. Save for a vacation or buy a car..." value={form.shortTermGoals || ''} onChange={(event) => onChange('shortTermGoals', event.target.value)} />
          </label>
          <label className="full-width">
            Long-term Goals (5+ years)
            <textarea placeholder="e.g. Child education fund, big home purchase..." value={form.longTermGoals || ''} onChange={(event) => onChange('longTermGoals', event.target.value)} />
          </label>
          <label>
            Retirement Planning Priority
            <select value={form.retirementPlanning ? 'yes' : 'no'} onChange={(event) => onChange('retirementPlanning', event.target.value === 'yes')}>
              <option value="no">Not a Priority currently</option>
              <option value="yes">Yes, include in my plan</option>
            </select>
          </label>
          <label>
            Any other Custom Goal?
            <input placeholder="e.g. Pay off XYZ loan" value={form.customGoal || ''} onChange={(event) => onChange('customGoal', event.target.value)} />
          </label>

          <div className="full-width" style={{ marginTop: 10 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 8 }}>Select Important Goal Tags</span>
            <div className="chips">
              {goalOptions.map((goal) => (
                <button
                  key={goal}
                  type="button"
                  className={`chip ${(form.goals || []).includes(goal) ? 'active' : ''}`}
                  onClick={() => toggleGoal(goal)}
                >
                  {(form.goals || []).includes(goal) ? '✓ ' : '+ '} {goal}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="summary-grid">
        <div className="summary-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
             <h3>Personal Details</h3>
             <button type="button" className="btn sm" onClick={() => setStep(1)}>✏️ Edit</button>
          </div>
          <p><strong>Name:</strong> {form.name || '-'}</p>
          <p><strong>Age:</strong> {form.age || '-'}</p>
          <p><strong>Status:</strong> <span style={{textTransform: 'capitalize'}}>{form.maritalStatus || '-'}</span></p>
          <p><strong>Dependents:</strong> {form.dependents || 0}</p>
        </div>

        <div className="summary-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
             <h3>Financial Snapshot</h3>
             <button type="button" className="btn sm" onClick={() => setStep(2)}>✏️ Edit</button>
          </div>
          <p><strong>Monthly In:</strong> ₹{Number(form.income || 0).toLocaleString('en-IN')}</p>
          <p><strong>Monthly Out:</strong> ₹{Number(form.expenses || 0).toLocaleString('en-IN')}</p>
          <p><strong>Cash Savings:</strong> ₹{Number(form.savings || 0).toLocaleString('en-IN')}</p>
          <p><strong>Investments:</strong> ₹{Number(form.existingInvestments || 0).toLocaleString('en-IN')}</p>
        </div>

        <div className="summary-card">
           <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
             <h3>Risk & Strategy</h3>
             <button type="button" className="btn sm" onClick={() => setStep(3)}>✏️ Edit</button>
          </div>
          <p><strong>Risk Profile:</strong> <span style={{textTransform: 'capitalize'}}>{form.riskAppetite}</span></p>
          <p><strong>Experience:</strong> <span style={{textTransform: 'capitalize'}}>{form.investmentExperience}</span></p>
          <p><strong>Retirement:</strong> {form.retirementPlanning ? '✅ Active' : '❌ Ignored'}</p>
          <p><strong>Key Tags:</strong> {(form.goals || []).join(', ') || 'None selected'}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="onboarding-page">
      <div className="page-head" style={{ marginBottom: 30, justifyContent: 'center', textAlign: 'center' }}>
        <div>
          <h1 style={{ fontSize: 32, marginBottom: 8 }}>Financial Profile Initialization</h1>
          <p style={{ fontSize: 15 }}>Complete these 5 steps to establish your personalized AI baseline.</p>
        </div>
      </div>

      <form className="card onboarding-card" onSubmit={handleSubmit} style={{ padding: 30 }}>
        <div className="wizard-progress" style={{ marginBottom: 30 }}>
          <div className="wizard-top-row">
            {stepTitles.map((title, index) => (
              <div key={title} className={`wizard-step ${index + 1 <= step ? 'active' : ''}`}>
                <span>{index + 1}</span>
                <small>{title}</small>
              </div>
            ))}
          </div>
          <div className="wizard-progress-track">
            <div className="wizard-progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <p style={{ textAlign: 'right', fontWeight: 700, color: 'var(--brand)' }}>{progress}% Setup</p>
        </div>

        <div className="wizard-content" style={{ minHeight: 320 }}>
          <h2 style={{ borderBottom: '2px solid var(--brand-soft)', paddingBottom: 10, display: 'inline-block' }}>
            {step}. {stepTitles[step - 1]}
          </h2>
          <div style={{ marginTop: 16 }}>
             {renderStep()}
          </div>
        </div>

        {(message || apiError) && (
           <div className={`note ${!message.includes('successfully') && !apiError ? 'warning' : 'ok'}`} style={{ marginTop: 24, textAlign: 'center' }}>
             {message || apiError}
           </div>
        )}

        <div className="wizard-actions" style={{ marginTop: 30, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
          <button className="btn" type="button" onClick={goPrev} disabled={step === 1 || loading}>
            ← Go Back
          </button>

          {step < 5 ? (
            <button className="btn primary" type="button" onClick={goNext} disabled={loading}>
              Next Step →
            </button>
          ) : (
            <button className="btn success" type="submit" disabled={loading} style={{ fontSize: 16, padding: '10px 24px' }}>
              {loading ? '🧠 Architecting Plan...' : '✨ Generate Intelligent Plan'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
