const attempts = new Map();
const windowMs = 15 * 60 * 1000;
const cleanup = setInterval(() => { const now = Date.now(); for (const [key, value] of attempts) if (value.until <= now) attempts.delete(key); }, windowMs);
cleanup.unref();
module.exports = (req, res, next) => {
  const key = String(req.userId), now = Date.now();
  let value = attempts.get(key);
  if (!value || value.until <= now) { value = { count: 0, until: now + windowMs }; attempts.set(key, value); }
  if (++value.count > 10) {
    res.set("Retry-After", String(Math.ceil((value.until - now) / 1000)));
    return res.status(429).json({ success: false, message: "Too many requests. Please try again later." });
  }
  next();
};
