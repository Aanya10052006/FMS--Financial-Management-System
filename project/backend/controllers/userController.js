const { getUserData, setUserData } = require('../models/userStore');
const { ok } = require('../utils/responseUtils');

function saveUser(req, res) {
  const payload = req.body || {};
  const userData = setUserData(payload);
  return ok(res, { userData });
}

function fetchUser(_req, res) {
  return ok(res, { userData: getUserData() });
}

module.exports = {
  saveUser,
  fetchUser
};
