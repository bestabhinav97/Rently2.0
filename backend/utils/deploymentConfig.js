function integer(env, name, fallback, min, max) {
  const raw = env[name];
  if (raw === undefined || raw === "") return fallback;
  if (!/^\d+$/.test(raw) || Number(raw) < min || Number(raw) > max) {
    throw new Error(`${name} must be an integer from ${min} to ${max}`);
  }
  return Number(raw);
}

function proxyTrust(env = process.env) {
  // Direct local development trusts no forwarded headers. Production Compose
  // has exactly one path: central Nginx -> API; the frontend never proxies API.
  return integer(env, "TRUST_PROXY_HOPS", 0, 0, 1) || false;
}

function mongoOptions(env = process.env) {
  return {
    maxPoolSize: integer(env, "MONGO_MAX_POOL_SIZE", 10, 1, 50),
    minPoolSize: 0,
    maxIdleTimeMS: 60000,
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
    socketTimeoutMS: 45000,
  };
}

function uploadLimit(env = process.env) {
  return integer(env, "MAX_BUFFERED_UPLOADS", env.NODE_ENV === "production" ? 1 : 0, 0, 4);
}

function validateProduction(env = process.env) {
  if (env.NODE_ENV !== "production") return;
  let origin;
  try { origin = new URL(env.CLIENT_ORIGIN); } catch { /* checked below */ }
  if (!origin || origin.protocol !== "https:" || origin.origin !== env.CLIENT_ORIGIN) {
    throw new Error("CLIENT_ORIGIN must be an exact HTTPS origin without a trailing slash or path");
  }
  if (env.STRIPE_TEST_MODE === "true" && env.STRIPE_SECRET_KEY && !env.STRIPE_SECRET_KEY.startsWith("sk_test_")) {
    throw new Error("This portfolio deployment accepts only Stripe sk_test_ secret keys");
  }
}

module.exports = { proxyTrust, mongoOptions, uploadLimit, validateProduction };
