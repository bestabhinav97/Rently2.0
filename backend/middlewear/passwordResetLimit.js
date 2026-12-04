const { createHash } = require("node:crypto");
const buckets = new Map();
const windowMs = 15 * 60 * 1000;
module.exports = (req, res, next) => {
  const now = Date.now();
  for (const [key, bucket] of buckets) if (bucket.until <= now) buckets.delete(key);
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const keys = [[`ip:${req.ip}`, 20],
    ...(email ? [[`email:${createHash("sha256").update(email).digest("hex")}`, 5]] : [])];
  for (const [key, limit] of keys) {
    const bucket = buckets.get(key);
    if (bucket?.count >= limit) {
      res.set("Retry-After", String(Math.ceil((bucket.until - now) / 1000)));
      return res.status(429).json({ success: false, message: "Too many reset requests. Please try again in 15 minutes." });
    }
  }
  for (const [key] of keys) {
    const bucket = buckets.get(key) || { count: 0, until: now + windowMs };
    bucket.count++; buckets.set(key, bucket);
  }
  next();
};
