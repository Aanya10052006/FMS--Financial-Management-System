const { toNumber, safePercent } = require('../utils/numberUtils');
const { generateAIInsights } = require('./aiModelService');

function getLifeStage(age) {
  const value = parseInt(age, 10) || 30;
  if (value < 30) return { stage: 'young', label: 'Early Career', desc: 'High growth focus', color: '#22c55e' };
  if (value < 45) return { stage: 'midlife', label: 'Mid Career', desc: 'Balanced growth & security', color: '#3b82f6' };
  if (value < 55) {
    return {
      stage: 'preretirement',
      label: 'Pre-Retirement',
      desc: 'Capital preservation focus',
      color: '#eab308'
    };
  }
  return { stage: 'retirement', label: 'Retirement', desc: 'Income & wealth preservation', color: '#f97316' };
}

function getRiskClassification(profile = {}) {
  const risk = String(profile.riskAppetite || profile.riskLevel || 'medium').toLowerCase();
  if (risk === 'low') return 'Low';
  if (risk === 'high') return 'High';
  return 'Medium';
}

function getRiskProfile(profile = {}) {
  const risk = String(profile.riskAppetite || profile.riskLevel || 'medium').toLowerCase();
  const age = parseInt(profile.age, 10) || 35;

  const map = {
    low: {
      label: 'Conservative',
      badgeClass: 'badge-green',
      color: '#22c55e',
      allocation: { equity: 20, debt: 60, liquid: 20 },
      recommended: ['liquid', 'debt', 'balanced']
    },
    medium: {
      label: 'Moderate',
      badgeClass: 'badge-blue',
      color: '#3b82f6',
      allocation: { equity: 50, debt: 35, liquid: 15 },
      recommended: ['index', 'balanced', 'elss', 'debt']
    },
    high: {
      label: 'Aggressive',
      badgeClass: 'badge-red',
      color: '#ef4444',
      allocation: { equity: 75, debt: 15, liquid: 10 },
      recommended: ['smallcap', 'elss', 'index', 'balanced']
    }
  };

  const selected = map[risk] || map.medium;
  const allocation = { ...selected.allocation };

  if (age > 50) {
    allocation.equity = Math.max(20, allocation.equity - 15);
    allocation.debt = Math.min(70, allocation.debt + 15);
  }

  return { ...selected, allocation };
}

function buildScore(profile = {}) {
  const income = toNumber(profile.income);
  const expenses = toNumber(profile.expenses);
  const savings = toNumber(profile.savings);
  const invested = toNumber(profile.existingInvestments);

  const savingsRatio = income > 0 ? savings / income : 0;
  const expenseRatio = income > 0 ? expenses / income : 0;
  const monthlySurplus = income - expenses;
  const investmentCapacity = income - expenses;
  const emergencyFund = expenses * 6;

  const reasons = [];
  let score = 0;

  const savingsPts = savingsRatio >= 0.3 ? 30 : savingsRatio >= 0.2 ? 22 : savingsRatio >= 0.1 ? 12 : 3;
  score += savingsPts;
  reasons.push({ label: 'Savings Ratio', pts: savingsPts, maxPts: 30, good: savingsRatio >= 0.2 });

  const expensePts = expenseRatio <= 0.5 ? 25 : expenseRatio <= 0.65 ? 18 : expenseRatio <= 0.8 ? 10 : 3;
  score += expensePts;
  reasons.push({ label: 'Expense Control', pts: expensePts, maxPts: 25, good: expenseRatio <= 0.65 });

  const emergencyCoverage = emergencyFund > 0 ? Math.min(invested / emergencyFund, 1) : 0;
  const emergencyPts = emergencyCoverage >= 1 ? 20 : emergencyCoverage >= 0.5 ? 13 : emergencyCoverage > 0 ? 7 : 0;
  score += emergencyPts;
  reasons.push({ label: 'Emergency Fund', pts: emergencyPts, maxPts: 20, good: emergencyCoverage >= 0.5 });

  const investmentRatio = income > 0 ? invested / (income * 12) : 0;
  const investmentPts = investmentRatio >= 3 ? 25 : investmentRatio >= 1 ? 17 : investmentRatio > 0 ? 9 : 0;
  score += investmentPts;
  reasons.push({ label: 'Investment Habit', pts: investmentPts, maxPts: 25, good: investmentRatio >= 1 });

  const normalized = Math.max(0, Math.min(100, Math.round(score)));
  const category = normalized >= 80 ? 'excellent' : normalized >= 60 ? 'good' : normalized >= 40 ? 'fair' : 'needs-improvement';
  const scoreLabel = normalized >= 80 ? 'Excellent' : normalized >= 60 ? 'Good' : normalized >= 40 ? 'Fair' : 'Poor';
  const scoreColor = normalized >= 80 ? '#22c55e' : normalized >= 60 ? '#3b82f6' : normalized >= 40 ? '#eab308' : '#ef4444';

  return {
    income,
    expenses,
    savings,
    invested,
    savingsRatio,
    expenseRatio,
    monthlySurplus,
    investmentCapacity,
    emergencyFund,
    emergencyFundStatus: emergencyCoverage >= 1 ? 'healthy' : emergencyCoverage >= 0.5 ? 'partial' : 'low',
    score: normalized,
    category,
    scoreLabel,
    scoreColor,
    scoreReasons: reasons,
    savingsRatioPct: safePercent(savingsRatio),
    expenseRatioPct: safePercent(expenseRatio)
  };
}

function analyzeProfile(profile = {}) {
  const core = buildScore(profile);
  const riskProfile = getRiskProfile(profile);
  const lifeStage = getLifeStage(profile.age);
  const riskClassification = getRiskClassification(profile);
  const ruleSip = Math.round((core.savings || 0) * 0.6);

  const analysis = {
    ...core,
    riskProfile,
    riskClassification,
    lifeStage,
    lifeStageClassification: lifeStage.label,
    healthScore: core.score,
    financialHealthScore: core.score,
    annualIncome: core.income * 12,
    investable: Math.max(0, core.investmentCapacity),
    surplus: Math.max(0, core.income - core.expenses - core.savings),
    sipRecommended: Math.max(1500, ruleSip),
    assetAllocation: riskProfile.allocation
  };

  const aiModel = generateAIInsights(profile, analysis);
  if (aiModel.suggestedSip > 0) {
    analysis.sipRecommended = Math.round((analysis.sipRecommended + aiModel.suggestedSip) / 2);
  }

  analysis.aiModel = aiModel;
  analysis.modelSegment = aiModel.segment?.id || '';

  return analysis;
}

module.exports = {
  analyzeProfile
};
