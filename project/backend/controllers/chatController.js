const { buildChatResponse } = require('../services/chatService');
const { getUserData } = require('../models/userStore');
const { ok } = require('../utils/responseUtils');

function chat(req, res) {
  const question = String(req.body?.question || req.body?.message || '').trim();
  const providedData = req.body?.userData && typeof req.body.userData === 'object' ? req.body.userData : null;
  const source = providedData || getUserData();

  const result = buildChatResponse(question, source);
  return ok(res, { question, response: result.answer });
}

module.exports = {
  chat
};
