function toNumber(value) {
  const num = parseFloat(value);
  return Number.isFinite(num) ? num : 0;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function safePercent(value) {
  return Math.round((Number(value) || 0) * 100);
}

module.exports = {
  toNumber,
  clamp,
  safePercent
};
