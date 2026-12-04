const buckets = new Map();
module.exports = (req, res, next) => {
  const now = Date.now(), key = req.ip;
  for (const [ip, value] of buckets) if (value.until <= now) buckets.delete(ip);
  const bucket = buckets.get(key) || { count: 0, until: now + 15 * 60 * 1000 };
  bucket.count++; buckets.set(key, bucket);
  if (bucket.count > 100) { res.set("Retry-After", String(Math.ceil((bucket.until - now) / 1000))); return res.status(429).json({ success: false, message: "Too many attempts. Please try again later." }); }
  next();
};
