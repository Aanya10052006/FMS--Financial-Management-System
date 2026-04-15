const { analyzeProfile } = require('../services/analysisService');
const { getUserData } = require('../models/userStore');

function analyze(req, res) {
  const body = req.body || {};
  const source = Object.keys(body).length ? body : getUserData();
  const analysis = analyzeProfile(source);

  return res.json({
    savingsRatio: analysis.savingsRatio,
    expenseRatio: analysis.expenseRatio,
    monthlySurplus: analysis.monthlySurplus,
    investmentCapacity: analysis.investmentCapacity,
    emergencyFund: analysis.emergencyFund,
    score: analysis.score,
    category: analysis.category,
    riskClassification: analysis.riskClassification,
    lifeStageClassification: analysis.lifeStageClassification,
    analysis
  });
}

module.exports = {
  analyze
};
