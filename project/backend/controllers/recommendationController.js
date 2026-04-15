const { generateRecommendations } = require('../services/recommendationService');
const { getUserData } = require('../models/userStore');
const { ok } = require('../utils/responseUtils');

function recommend(req, res) {
  const body = req.body || {};
  const source = Object.keys(body).length ? body : getUserData();
  const { analysis, recommendations } = generateRecommendations(source);
  return ok(res, { analysis, recommendations });
}

module.exports = {
  recommend
};
