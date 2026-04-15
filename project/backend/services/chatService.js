const { analyzeProfile } = require('./analysisService');
const { generateRecommendations } = require('./recommendationService');

function formatINR(value) {
  return Math.round(value || 0).toLocaleString('en-IN');
}

function buildChatResponse(question = '', profile = {}) {
  const analysis = analyzeProfile(profile);
  const { recommendations } = generateRecommendations(profile);
  const q = String(question || '').toLowerCase();
  const name = profile.name ? ` ${profile.name}` : '';

  if (/ai|model|cluster|segment/.test(q)) {
    const segment = analysis.aiModel?.segment?.label || 'Balanced Builder';
    const confidence = Math.round((analysis.aiModel?.confidence || 0) * 100);
    const sip = analysis.aiModel?.suggestedSip || analysis.sipRecommended;
    const delta = analysis.aiModel?.projectedScoreDelta || 0;
    return {
      answer: `Hi${name}, the AI model classified your profile as ${segment} with ${confidence}% confidence. Suggested SIP is INR ${formatINR(sip)} and projected score improvement is about +${delta} points over the next review cycle.`
    };
  }

  if (/saving|enough|ratio/.test(q)) {
    const pct = (analysis.savingsRatio * 100).toFixed(1);
    const target = Math.round((analysis.income || 0) * 0.3);
    const gap = Math.max(0, target - (analysis.savings || 0));
    const status = analysis.savingsRatio >= 0.2 ? 'above' : 'below';

    return {
      answer: `Hi${name}, your savings ratio is ${pct}%. You are ${status} the minimum 20% threshold. A strong benchmark is 30%, so try adding around INR ${formatINR(gap)} per month to savings.`
    };
  }

  if (/how should i invest|where should i invest|invest|sip|fund|portfolio/.test(q)) {
    const risk = String(profile.riskAppetite || profile.riskLevel || 'medium').toLowerCase();
    const segmentLabel = analysis.aiModel?.segment?.label || 'Balanced Builder';
    const mutualFund = recommendations.find((item) => item.id === 'mutual-fund-types');
    const sipRec = recommendations.find((item) => item.id === 'sip-recommendation');

    const plan = risk === 'low'
      ? 'focus on FD and debt funds'
      : risk === 'high'
        ? 'focus on equity-heavy SIP with long horizon'
        : 'use hybrid + index funds for balanced growth';

    return {
      answer: `Hi${name}, based on your profile category ${analysis.category}, you should ${plan}. Your AI segment is ${segmentLabel}, suggested monthly SIP is INR ${formatINR(sipRec?.amount || analysis.sipRecommended)}, and preferred mutual fund mix is ${mutualFund?.subtitle || 'Hybrid + Index Funds'}. Keep your emergency fund target at INR ${formatINR(analysis.emergencyFund)}.`
    };
  }

  if (/emergency|fund|buffer/.test(q)) {
    return {
      answer: `Hi${name}, your emergency fund target is INR ${formatINR(analysis.emergencyFund)} (6 x monthly expenses). Build this before aggressive investing.`
    };
  }

  return {
    answer: `Hi${name}, your current financial score is ${analysis.score}/100 (${analysis.category}), savings ratio is ${(analysis.savingsRatio * 100).toFixed(1)}%, and expense ratio is ${(analysis.expenseRatio * 100).toFixed(1)}%. Ask about savings, investing, or emergency fund for specific guidance.`
  };
}

module.exports = {
  buildChatResponse
};
