const { normalizeUserPayload } = require('./userModel');

let userData = {};

function setUserData(nextData = {}) {
  userData = normalizeUserPayload(nextData);
  return userData;
}

function getUserData() {
  return { ...userData };
}

function hasUserData() {
  return Object.keys(userData).length > 0;
}

function clearUserData() {
  userData = {};
}

module.exports = {
  setUserData,
  getUserData,
  hasUserData,
  clearUserData
};
