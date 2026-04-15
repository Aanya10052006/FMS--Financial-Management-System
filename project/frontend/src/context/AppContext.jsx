import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchAnalysis, fetchChatReply, fetchRecommendations, fetchUserProfile, saveUserProfile } from '../services/api.js';

const STORAGE_KEY = 'finwise_react_v2';
const MODEL_VERSION = 'frontend-local-v2';

const SEGMENTS = [
  {
    id: 'recovery-planner',
    label: 'Recovery Planner',
    description: 'Needs stronger savings discipline and emergency buffer.',
    centroid: [0.08, 0.82, 0.05, 0.05, 0.45, 0.4]
  },
  {
    id: 'balanced-builder',
    label: 'Balanced Builder',
    description: 'Healthy base with room to improve long-term compounding.',
    centroid: [0.2, 0.62, 0.35, 0.25, 0.52, 0.55]
  },
  {
    id: 'growth-accelerator',
    label: 'Growth Accelerator',
    description: 'Strong cashflow discipline suited for long-horizon growth.',
    centroid: [0.32, 0.48, 0.75, 0.55, 0.4, 0.7]
  }
];

const defaultProfile = {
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
  riskAppetite: '',
  investmentExperience: 'beginner',
  shortTermGoals: '',
  longTermGoals: '',
  retirementPlanning: false,
  customGoal: '',
  goals: []
};

const defaultPlanner = {
  monthlyInvestment: 5000,
  duration: 10,
  expectedReturn: 12
};

function toNumber(value) {
  const num = Number.parseFloat(value);
  return Number.isFinite(num) ? num : 0;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function safePercent(value) {
  return Math.round((Number(value) || 0) * 100);
}

function capitalize(value = '') {
  const text = String(value || '');
  return text ? `${text[0].toUpperCase()}${text.slice(1)}` : '';
}

function getLifeStage(age) {
  const value = Number.parseInt(age, 10) || 30;
  if (value < 30) return { stage: 'young', label: 'Early Career', desc: 'High growth focus' };
  if (value < 45) return { stage: 'midlife', label: 'Mid Career', desc: 'Balanced growth and security' };
  if (value < 55) return { stage: 'preretirement', label: 'Pre-Retirement', desc: 'Capital preservation focus' };
  return { stage: 'retirement', label: 'Retirement', desc: 'Income and wealth preservation' };
}

function getRiskProfile(profile = {}) {
  const risk = String(profile.riskAppetite || profile.riskLevel || 'medium').toLowerCase();
  const age = Number.parseInt(profile.age, 10) || 35;

  const map = {
    low: {
      label: 'Conservative',
      allocation: { equity: 20, debt: 60, liquid: 20 },
      expectedReturnRange: '6% - 9%'
    },
    medium: {
      label: 'Moderate',
      allocation: { equity: 50, debt: 35, liquid: 15 },
      expectedReturnRange: '9% - 13%'
    },
    high: {
      label: 'Aggressive',
      allocation: { equity: 75, debt: 15, liquid: 10 },
      expectedReturnRange: '12% - 16%'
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

function riskValue(riskLevel) {
  const risk = String(riskLevel || 'medium').toLowerCase();
  if (risk === 'low') return 0.25;
  if (risk === 'high') return 0.85;
  return 0.55;
}

function distance(a, b) {
  return Math.sqrt(a.reduce((sum, current, idx) => sum + (current - b[idx]) ** 2, 0));
}

function buildScore(profile = {}) {
  const income = toNumber(profile.income);
  const expenses = toNumber(profile.expenses);
  const savings = toNumber(profile.savings);
  const invested = toNumber(profile.existingInvestments);

  const savingsRatio = income > 0 ? savings / income : 0;
  const expenseRatio = income > 0 ? expenses / income : 0;
  const monthlySurplus = income - expenses;
  const emergencyFund = expenses * 6;
  const investmentCapacity = income - expenses;

  const emergencyCoverage = emergencyFund > 0 ? invested / emergencyFund : 0;
  const investmentRatio = income > 0 ? invested / (income * 12) : 0;

  let score = 0;
  score += savingsRatio >= 0.3 ? 30 : savingsRatio >= 0.2 ? 22 : savingsRatio >= 0.1 ? 12 : 3;
  score += expenseRatio <= 0.5 ? 25 : expenseRatio <= 0.65 ? 18 : expenseRatio <= 0.8 ? 10 : 3;
  score += emergencyCoverage >= 1 ? 20 : emergencyCoverage >= 0.5 ? 13 : emergencyCoverage > 0 ? 7 : 0;
  score += investmentRatio >= 3 ? 25 : investmentRatio >= 1 ? 17 : investmentRatio > 0 ? 9 : 0;

  const normalized = Math.max(0, Math.min(100, Math.round(score)));
  const category =
    normalized >= 80 ? 'excellent' : normalized >= 60 ? 'good' : normalized >= 40 ? 'fair' : 'needs-improvement';

  return {
    income,
    expenses,
    savings,
    invested,
    savingsRatio,
    expenseRatio,
    monthlySurplus,
    emergencyFund,
    investmentCapacity,
    emergencyFundStatus: emergencyCoverage >= 1 ? 'healthy' : emergencyCoverage >= 0.5 ? 'partial' : 'low',
    score: normalized,
    category,
    savingsRatioPct: safePercent(savingsRatio),
    expenseRatioPct: safePercent(expenseRatio)
  };
}

function vectorize(profile = {}, analysis = {}) {
  const income = toNumber(analysis.income || profile.income);
  const expenses = toNumber(analysis.expenses || profile.expenses);
  const invested = toNumber(analysis.invested || profile.existingInvestments);
  const savingsRatio = income > 0 ? toNumber(analysis.savingsRatio || profile.savings / income) : 0;
  const expenseRatio = income > 0 ? toNumber(analysis.expenseRatio || expenses / income) : 0;
  const emergencyTarget = expenses * 6;
  const emergencyCoverage = emergencyTarget > 0 ? invested / emergencyTarget : 0;
  const investmentHabit = income > 0 ? invested / (income * 12) : 0;

  const age = Number.parseInt(profile.age, 10) || 35;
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
    confidence: Number(confidence.toFixed(2))
  };
}

function suggestSip(profile = {}, analysis = {}, segment = {}) {
  const income = toNumber(analysis.income || profile.income);
  const investmentCapacity = Math.max(0, toNumber(analysis.investmentCapacity || income - analysis.expenses));

  const segmentMultiplier = {
    'recovery-planner': 0.75,
    'balanced-builder': 0.9,
    'growth-accelerator': 1
  };

  const base = Math.max(1500, investmentCapacity * (segmentMultiplier[segment.id] || 0.85));
  return Math.round(base);
}

function generateAIInsights(profile = {}, analysis = {}) {
  const segment = predictSegment(profile, analysis);
  const suggestedSip = suggestSip(profile, analysis, segment);

  return {
    modelVersion: MODEL_VERSION,
    segment,
    confidence: segment.confidence,
    suggestedSip,
    projectedScoreDelta: analysis.score < 60 ? 8 : 5
  };
}

function classifyRisk(profile = {}) {
  const risk = String(profile.riskAppetite || 'medium').toLowerCase();
  if (risk === 'low') return 'Low';
  if (risk === 'high') return 'High';
  return 'Medium';
}

function analyzeProfileLocal(profile = {}) {
  const core = buildScore(profile);
  const riskProfile = getRiskProfile(profile);
  const lifeStage = getLifeStage(profile.age);
  const aiModel = generateAIInsights(profile, core);
  const riskClassification = classifyRisk(profile);
  const sipRecommended = Math.round((Math.max(1500, core.savings * 0.6) + aiModel.suggestedSip) / 2);

  return {
    ...core,
    riskProfile,
    riskClassification,
    lifeStage,
    lifeStageClassification: lifeStage.label,
    financialHealthScore: core.score,
    healthScore: core.score,
    annualIncome: core.income * 12,
    investable: Math.max(0, core.investmentCapacity),
    surplus: Math.max(0, core.income - core.expenses - core.savings),
    sipRecommended,
    aiModel,
    modelSegment: aiModel.segment?.id || '',
    assetAllocation: riskProfile.allocation
  };
}

function toRecommendation(payload) {
  return {
    ...payload,
    returnRange: payload.expectedReturn,
    horizon: payload.timeHorizon
  };
}

function generateRecommendationsLocal(profile = {}, analysis = {}) {
  const risk = String((analysis.riskClassification || profile.riskAppetite || 'medium')).toLowerCase();
  const hasDependents = toNumber(profile.dependents) > 0;
  const emergencyShortfall = Math.max(0, (analysis.emergencyFund || 0) - (analysis.invested || 0));

  const mutualFundChoice =
    risk === 'low'
      ? 'Large Cap Index + Hybrid Debt Funds'
      : risk === 'high'
        ? 'Index + Flexi Cap + Large & Mid Cap Funds'
        : 'Hybrid + Index + Large Cap Funds';

  const mutualFundReturn = risk === 'low' ? '7% - 10%' : risk === 'high' ? '11% - 16%' : '9% - 13%';
  const timeHorizon = risk === 'low' ? '3 - 5 Years' : risk === 'high' ? '7 - 15 Years' : '5 - 10 Years';
  const sipAmount = Math.max(1500, Math.round((analysis.sipRecommended || 0) / 500) * 500);
  const insuranceCoverage = Math.max((analysis.annualIncome || 0) * (hasDependents ? 12 : 8), 2000000);

  return [
    toRecommendation({
      id: 'emergency-fund',
      title: 'Emergency Fund Recommendation',
      reason:
        emergencyShortfall > 0
          ? `You need about ₹${Math.round(emergencyShortfall).toLocaleString('en-IN')} more to complete 6 months of safety buffer.`
          : 'Your emergency buffer is healthy. Keep the corpus liquid and separate from investments.',
      riskLevel: 'Very Low',
      expectedReturn: '4% - 7%',
      timeHorizon: 'Immediate to 12 Months',
      amount: Math.round(analysis.emergencyFund || 0),
      type: 'safety'
    }),
    toRecommendation({
      id: 'sip-recommendation',
      title: 'Monthly SIP Recommendation',
      reason: `Based on your investment capacity of ₹${Math.round(analysis.investmentCapacity || 0).toLocaleString('en-IN')}, this SIP keeps your cashflow balanced.`,
      riskLevel: capitalize(risk),
      expectedReturn: analysis.riskProfile?.expectedReturnRange || '9% - 13%',
      timeHorizon,
      amount: sipAmount,
      type: 'sip'
    }),
    toRecommendation({
      id: 'mutual-fund-types',
      title: 'Mutual Fund Type Mix',
      reason: `Your ${capitalize(risk)} risk profile and ${analysis.lifeStageClassification || 'current'} stage align with this mutual fund mix.`,
      riskLevel: capitalize(risk),
      expectedReturn: mutualFundReturn,
      timeHorizon,
      amount: sipAmount,
      type: 'mutual-funds',
      subtitle: mutualFundChoice
    }),
    toRecommendation({
      id: 'insurance-advice',
      title: 'Insurance Advice',
      reason: hasDependents
        ? 'Since you have dependents, strong term and health coverage should be in place before aggressive investing.'
        : 'A base term and health cover protects your long-term investment journey from shocks.',
      riskLevel: 'Low',
      expectedReturn: 'Protection Focus',
      timeHorizon: 'Buy Now, Review Every Year',
      amount: insuranceCoverage,
      type: 'insurance'
    }),
    toRecommendation({
      id: 'retirement-ppf',
      title: 'PPF and Retirement Plan',
      reason: profile.retirementPlanning
        ? 'You enabled retirement planning. Add PPF/NPS for tax-efficient long-term compounding.'
        : 'Add a retirement bucket early to reduce pressure later and improve long-term stability.',
      riskLevel: 'Low to Medium',
      expectedReturn: '7% - 10%',
      timeHorizon: '15 - 25 Years',
      amount: Math.max(1500, Math.round(sipAmount * 0.2)),
      type: 'retirement'
    })
  ];
}

function buildChatResponseLocal(question = '', profile = {}, analysis = {}, recommendations = []) {
  const q = String(question || '').toLowerCase();
  const name = profile.name ? ` ${profile.name}` : '';

  if (/am i saving enough|saving enough|savings ratio/.test(q)) {
    const pct = (analysis.savingsRatio * 100).toFixed(1);
    const target = Math.round((analysis.income || 0) * 0.3);
    const gap = Math.max(0, target - (analysis.savings || 0));
    const verdict = analysis.savingsRatio >= 0.2 ? 'currently in a good zone' : 'currently below the healthy zone';
    return `Hi${name}, your savings ratio is ${pct}% and you are ${verdict}. Aim for 30%, which means adding about ₹${gap.toLocaleString('en-IN')} monthly.`;
  }

  if (/how should i invest|where should i invest|investment plan|sip/.test(q)) {
    const mutualFund = recommendations.find((item) => item.id === 'mutual-fund-types');
    const sipRec = recommendations.find((item) => item.id === 'sip-recommendation');
    return `Hi${name}, start with ₹${Math.round(sipRec?.amount || analysis.sipRecommended || 0).toLocaleString('en-IN')} SIP monthly. Suggested mix is ${mutualFund?.subtitle || 'Hybrid + Index Funds'} for a ${analysis.riskClassification || 'Medium'} risk profile.`;
  }

  if (/emergency|buffer/.test(q)) {
    return `Hi${name}, your emergency fund target is ₹${Math.round(analysis.emergencyFund || 0).toLocaleString('en-IN')} (6 months of expenses).`;
  }

  if (/insurance/.test(q)) {
    const insurance = recommendations.find((item) => item.id === 'insurance-advice');
    return `Hi${name}, recommended insurance cover is around ₹${Math.round(insurance?.amount || 0).toLocaleString('en-IN')}. Keep term and health cover active before scaling equity risk.`;
  }

  return `Hi${name}, your financial health score is ${analysis.score}/100, savings ratio is ${(analysis.savingsRatio * 100).toFixed(1)}%, and expense ratio is ${(analysis.expenseRatio * 100).toFixed(1)}%. Ask me about savings, investing, emergency fund, or insurance.`;
}

function normalizeProfile(nextProfile = {}) {
  return {
    ...defaultProfile,
    ...nextProfile,
    goals: Array.isArray(nextProfile.goals) ? nextProfile.goals : defaultProfile.goals
  };
}

function isProfileComplete(nextProfile = {}) {
  const profile = normalizeProfile(nextProfile);
  return Boolean(
    profile.name &&
      toNumber(profile.age) > 0 &&
      profile.maritalStatus &&
      toNumber(profile.income) > 0 &&
      toNumber(profile.expenses) >= 0 &&
      toNumber(profile.savings) >= 0 &&
      profile.riskAppetite
  );
}

function plannerFromAnalysis(analysis = {}, current = defaultPlanner) {
  const risk = String(analysis.riskClassification || '').toLowerCase();
  const expectedReturn = risk === 'high' ? 14 : risk === 'low' ? 8 : 11;

  return {
    ...current,
    monthlyInvestment: Math.max(1000, Math.round(analysis.sipRecommended || current.monthlyInvestment || 5000)),
    expectedReturn
  };
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [profileComplete, setProfileComplete] = useState(false);
  const [profile, setProfile] = useState(defaultProfile);
  const [analysis, setAnalysis] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [goals, setGoals] = useState([]);
  const [chatHistory, setChatHistory] = useState([]);
  const [plannerConfig, setPlannerConfig] = useState(defaultPlanner);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (typeof parsed.profileComplete === 'boolean') setProfileComplete(parsed.profileComplete);
      if (parsed.profile) setProfile(normalizeProfile(parsed.profile));
      if (parsed.analysis) setAnalysis(parsed.analysis);
      if (Array.isArray(parsed.recommendations)) setRecommendations(parsed.recommendations);
      if (Array.isArray(parsed.goals)) setGoals(parsed.goals);
      if (Array.isArray(parsed.chatHistory)) setChatHistory(parsed.chatHistory.slice(-60));
      if (parsed.plannerConfig) setPlannerConfig((prev) => ({ ...prev, ...parsed.plannerConfig }));
    } catch (_error) {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          profileComplete,
          profile,
          analysis,
          recommendations,
          goals,
          chatHistory: chatHistory.slice(-60),
          plannerConfig
        })
      );
    } catch (_error) {
      // Ignore local storage failures.
    }
  }, [profileComplete, profile, analysis, recommendations, goals, chatHistory, plannerConfig]);

  useEffect(() => {
    let mounted = true;

    async function syncFromBackend() {
      try {
        const remoteProfile = await fetchUserProfile();
        if (!mounted || !remoteProfile || !remoteProfile.name) return;

        const normalized = normalizeProfile(remoteProfile);
        const response = await fetchRecommendations(normalized);

        const analysisData = response.analysis || analyzeProfileLocal(normalized);
        const recommendationData = response.recommendations?.length
          ? response.recommendations
          : generateRecommendationsLocal(normalized, analysisData);

        setProfile(normalized);
        setProfileComplete(isProfileComplete(normalized));
        setAnalysis(analysisData);
        setRecommendations(recommendationData);
        setPlannerConfig((prev) => plannerFromAnalysis(analysisData, prev));
      } catch (_error) {
        // Ignore startup backend sync errors.
      }
    }

    syncFromBackend();
    return () => {
      mounted = false;
    };
  }, []);

  const submitProfile = useCallback(async (nextProfile) => {
    setLoading(true);
    setApiError('');

    const normalizedProfile = normalizeProfile(nextProfile);
    const complete = isProfileComplete(normalizedProfile);

    if (!complete) {
      setApiError('Please complete all required fields in onboarding.');
      setLoading(false);
      return false;
    }

    try {
      await saveUserProfile(normalizedProfile);

      const recommendationResponse = await fetchRecommendations(normalizedProfile);
      const analysisData = recommendationResponse.analysis || (await fetchAnalysis(normalizedProfile));
      const safeAnalysis = analysisData || analyzeProfileLocal(normalizedProfile);
      const recommendationData = recommendationResponse.recommendations?.length
        ? recommendationResponse.recommendations
        : generateRecommendationsLocal(normalizedProfile, safeAnalysis);

      setProfile(normalizedProfile);
      setProfileComplete(true);
      setAnalysis(safeAnalysis);
      setRecommendations(recommendationData);
      setPlannerConfig((prev) => plannerFromAnalysis(safeAnalysis, prev));
      return true;
    } catch (_error) {
      const localAnalysis = analyzeProfileLocal(normalizedProfile);
      const localRecommendations = generateRecommendationsLocal(normalizedProfile, localAnalysis);

      setProfile(normalizedProfile);
      setProfileComplete(true);
      setAnalysis(localAnalysis);
      setRecommendations(localRecommendations);
      setPlannerConfig((prev) => plannerFromAnalysis(localAnalysis, prev));
      setApiError('Backend unavailable. Showing local AI simulation results.');
      return true;
    } finally {
      setLoading(false);
    }
  }, []);

  const sendChat = useCallback(
    async (question) => {
      const text = String(question || '').trim();
      if (!text) return '';

      const userMsg = { role: 'user', content: text, time: new Date().toISOString() };
      setChatHistory((prev) => [...prev, userMsg]);

      try {
        const backendReply = await fetchChatReply(text, profile);
        if (!backendReply) throw new Error('Empty backend chat response');

        const aiMsg = { role: 'ai', content: backendReply, time: new Date().toISOString() };
        setChatHistory((prev) => [...prev, aiMsg]);
        return backendReply;
      } catch (_error) {
        const analysisData = analysis || analyzeProfileLocal(profile);
        const recommendationData = recommendations.length
          ? recommendations
          : generateRecommendationsLocal(profile, analysisData);
        const fallback = buildChatResponseLocal(text, profile, analysisData, recommendationData);
        const aiMsg = { role: 'ai', content: fallback, time: new Date().toISOString() };
        setChatHistory((prev) => [...prev, aiMsg]);
        return fallback;
      }
    },
    [analysis, profile, recommendations]
  );

  const value = useMemo(
    () => ({
      profileComplete,
      profile,
      analysis,
      recommendations,
      goals,
      chatHistory,
      plannerConfig,
      loading,
      apiError,
      setGoals,
      setPlannerConfig,
      setChatHistory,
      submitProfile,
      sendChat
    }),
    [
      profileComplete,
      profile,
      analysis,
      recommendations,
      goals,
      chatHistory,
      plannerConfig,
      loading,
      apiError,
      submitProfile,
      sendChat
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppState must be used within AppProvider');
  }
  return context;
}

