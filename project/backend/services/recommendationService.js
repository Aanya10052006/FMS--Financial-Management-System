const { analyzeProfile } = require('./analysisService');

function toRecommendation(payload) {
  return {
    ...payload,
    returnRange: payload.expectedReturn,
    horizon: payload.timeHorizon
  };
}

function generateRecommendations(profile = {}) {
  const analysis = analyzeProfile(profile);
  const recommendations = [];
  const risk = String(profile.riskAppetite || profile.riskLevel || 'medium').toLowerCase();
  const riskTitle = risk === 'low' ? 'Low' : risk === 'high' ? 'High' : 'Medium';

  const mutualFundType =
    risk === 'low'
      ? 'Large Cap Index + Hybrid Debt Funds'
      : risk === 'high'
        ? 'Index + Flexi Cap + Large and Mid Cap Funds'
        : 'Hybrid + Index + Large Cap Funds';

  const mutualFundReturn = risk === 'low' ? '7% - 10%' : risk === 'high' ? '11% - 16%' : '9% - 13%';
  const investmentHorizon = risk === 'low' ? '3 - 5 Years' : risk === 'high' ? '7 - 15 Years' : '5 - 10 Years';
  const emergencyShortfall = Math.max(0, (analysis.emergencyFund || 0) - (analysis.invested || 0));
  const recommendedSip = Math.max(1500, Math.round((analysis.sipRecommended || 0) / 500) * 500);
  const hasDependents = Number(profile.dependents || 0) > 0;
  const insuranceCover = Math.max((analysis.annualIncome || 0) * (hasDependents ? 12 : 8), 2000000);

  recommendations.push(
    toRecommendation({
      id: 'emergency-fund',
      type: 'safety',
      title: 'Emergency Fund Recommendation',
      reason:
        emergencyShortfall > 0
          ? `Your emergency buffer is short by about INR ${Math.round(emergencyShortfall).toLocaleString('en-IN')}. Build it before high-risk investing.`
          : 'Your emergency corpus already covers 6 months of expenses. Maintain this in low-risk liquid options.',
      riskLevel: 'Very Low',
      expectedReturn: '4% - 7%',
      timeHorizon: 'Immediate to 12 Months',
      amount: Math.round(analysis.emergencyFund || 0)
    })
  );

  recommendations.push(
    toRecommendation({
      id: 'sip-recommendation',
      type: 'sip',
      title: 'Monthly SIP Recommendation',
      reason: `Based on your investment capacity of INR ${Math.round(analysis.investmentCapacity || 0).toLocaleString('en-IN')} and goals, this amount is a balanced start.`,
      riskLevel: riskTitle,
      expectedReturn: analysis.riskProfile?.expectedReturnRange || mutualFundReturn,
      timeHorizon: investmentHorizon,
      amount: recommendedSip
    })
  );

  recommendations.push(
    toRecommendation({
      id: 'mutual-fund-types',
      type: 'mutual-funds',
      title: 'Mutual Fund Types',
      subtitle: mutualFundType,
      reason: `This mix aligns with your ${riskTitle} risk appetite and ${analysis.lifeStageClassification || 'current life stage'} profile.`,
      riskLevel: riskTitle,
      expectedReturn: mutualFundReturn,
      timeHorizon: investmentHorizon,
      amount: recommendedSip
    })
  );

  recommendations.push(
    toRecommendation({
      id: 'insurance-advice',
      type: 'insurance',
      title: 'Insurance Advice',
      reason: hasDependents
        ? 'Since you have dependents, prioritize term insurance and health insurance before scaling risk assets.'
        : 'Keep a strong base health and term cover to protect long-term investment continuity.',
      riskLevel: 'Low',
      expectedReturn: 'Protection Focus',
      timeHorizon: 'Buy Now, Review Yearly',
      amount: Math.round(insuranceCover)
    })
  );

  recommendations.push(
    toRecommendation({
      id: 'retirement-ppf',
      type: 'retirement',
      title: 'PPF and Retirement Planning',
      reason: profile.retirementPlanning
        ? 'You selected retirement planning. Add PPF or NPS to create a tax-efficient retirement corpus.'
        : 'Start a retirement bucket early with PPF/NPS to reduce pressure in later life stages.',
      riskLevel: 'Low to Medium',
      expectedReturn: '7% - 10%',
      timeHorizon: '15 - 25 Years',
      amount: Math.max(1500, Math.round(recommendedSip * 0.2))
    })
  );

  return { analysis, recommendations };
}

module.exports = {
  generateRecommendations
};
