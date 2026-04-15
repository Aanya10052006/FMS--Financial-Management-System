const { clamp, toNumber } = require('../utils/numberUtils');

const modelVersion = 'fms-segment-v1-js';

const SEGMENTS = [
  {
    id: 'recovery-planner',
    label: 'Recovery Planner',
    description: 'Needs stronger savings discipline and emergency buffer.',
    focus: 'stability',
    centroid: [0.08, 0.82, 0.05, 0.05, 0.45, 0.4],
    allocationTilt: { equity: 20, debt: 60, liquid: 20 }
  },
  {
    id: 'balanced-builder',
    label: 'Balanced Builder',
    description: 'Healthy base with room to improve long-term compounding.',
    focus: 'balanced_growth',
    centroid: [0.2, 0.62, 0.35, 0.25, 0.52, 0.55],
    allocationTilt: { equity: 45, debt: 40, liquid: 15 }
  },
  {
    id: 'growth-accelerator',
    label: 'Growth Accelerator',
    description: 'Strong cashflow discipline suited for long-horizon growth.',
    focus: 'growth',
    centroid: [0.32, 0.48, 0.75, 0.55, 0.4, 0.7],
    allocationTilt: { equity: 65, debt: 25, liquid: 10 }
  }
];

function riskValue(riskLevel) {
  const risk = String(riskLevel || 'medium').toLowerCase();
  if (risk === 'low') return 0.25;
  if (risk === 'high') return 0.85;
  return 0.55;
}

function distance(a, b) {
  return Math.sqrt(a.reduce((sum, current, idx) => sum + (current - b[idx]) ** 2, 0));
}

function vectorize(profile = {}, analysis = {}) {
  const income = toNumber(analysis.income || profile.income);
  const expenses = toNumber(analysis.expenses || profile.expenses);
  const savings = toNumber(analysis.savings || profile.savings);
  const invested = toNumber(analysis.invested || profile.existingInvestments);

  const savingsRatio = income > 0 ? toNumber(analysis.savingsRatio || savings / income) : 0;
  const expenseRatio = income > 0 ? toNumber(analysis.expenseRatio || expenses / income) : 0;

  const emergencyTarget = expenses * 6;
  const emergencyCoverage = emergencyTarget > 0 ? invested / emergencyTarget : 0;
  const investmentHabit = income > 0 ? invested / (income * 12) : 0;

  const age = parseInt(profile.age, 10) || 35;
  const ageNorm = clamp((age - 20) / 40, 0, 1);
  const riskNorm = riskValue(profile.riskAppetite || profile.riskLevel);

  return [
    clamp(savingsRatio, 0, 1),
    clamp(expenseRatio, 0, 1),
    clamp(emergencyCoverage, 0, 1),
    clamp(investmentHabit, 0, 1),
    ageNorm,
    riskNorm
  ];
}

function predictSegment(profile = {}, analysis = {}) {
  const vector = vectorize(profile, analysis);

  const best = SEGMENTS.reduce((acc, segment) => {
    const d = distance(vector, segment.centroid);
    if (!acc || d < acc.distance) {
      return { segment, distance: d };
    }
    return acc;
  }, null);

  const confidence = clamp(1 - best.distance / 2.2, 0.15, 0.99);

  return {
    id: best.segment.id,
    label: best.segment.label,
    description: best.segment.description,
    focus: best.segment.focus,
    confidence: Number(confidence.toFixed(2)),
    allocationTilt: best.segment.allocationTilt
  };
}

function suggestSip(profile = {}, analysis = {}, segment = {}) {
  const income = toNumber(analysis.income || profile.income);
  const savings = toNumber(analysis.savings || profile.savings);

  const base = Math.max(income * 0.1, savings * 0.6);

  const segmentMultiplier = {
    'recovery-planner': 0.85,
    'balanced-builder': 1,
    'growth-accelerator': 1.2
  };

  const riskMultiplier = {
    low: 0.9,
    medium: 1,
    high: 1.15
  };

  const risk = String(profile.riskAppetite || profile.riskLevel || 'medium').toLowerCase();
  return Math.max(0, Math.round(base * (segmentMultiplier[segment.id] || 1) * (riskMultiplier[risk] || 1)));
}

function predictScoreDelta(analysis = {}, segment = {}) {
  const score = toNumber(analysis.score);
  if (segment.id === 'recovery-planner') return score < 40 ? 8 : 5;
  if (segment.id === 'growth-accelerator') return score < 75 ? 6 : 4;
  return score < 60 ? 6 : 4;
}

function generateAIInsights(profile = {}, analysis = {}) {
  const segment = predictSegment(profile, analysis);
  const suggestedSip = suggestSip(profile, analysis, segment);
  const projectedScoreDelta = predictScoreDelta(analysis, segment);

  return {
    modelVersion,
    segment,
    confidence: segment.confidence,
    suggestedSip,
    projectedScoreDelta,
    notes: [
      'Segment is inferred from savings ratio, expense ratio, emergency coverage, age and risk profile.',
      'Suggested SIP is a model target and should be aligned with monthly cashflow.'
    ]
  };
}

module.exports = {
  modelVersion,
  generateAIInsights
};
