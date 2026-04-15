function ok(res, payload = {}) {
  return res.json({ ok: true, ...payload });
}

module.exports = {
  ok
};
