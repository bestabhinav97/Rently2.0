const { test } = require("node:test");
const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");
const express = require("express");
const { proxyTrust, mongoOptions, uploadLimit, validateProduction } = require("../utils/deploymentConfig");
const { createBufferedUploadLimit } = require("../middlewear/bufferedUploadLimit");

test("one trusted proxy uses the nearest forwarded address, not a forged first hop", async () => {
  const app = express();
  app.set("trust proxy", proxyTrust({ TRUST_PROXY_HOPS: "1" }));
  app.get("/", (req, res) => res.json({ ip: req.ip, secure: req.secure }));
  const server = await new Promise(resolve => {
    const listening = app.listen(0, "127.0.0.1", () => resolve(listening));
  });
  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}`, {
      headers: { "X-Forwarded-For": "198.51.100.99, 203.0.113.8", "X-Forwarded-Proto": "https" },
    });
    assert.deepEqual(await response.json(), { ip: "203.0.113.8", secure: true });
  } finally { await new Promise(resolve => server.close(resolve)); }
  assert.equal(proxyTrust({}), false);
  assert.throws(() => proxyTrust({ TRUST_PROXY_HOPS: "true" }));
  assert.throws(() => proxyTrust({ TRUST_PROXY_HOPS: "2" }));
});

test("buffered uploads share capacity and release once after completion or disconnect", () => {
  const guard = createBufferedUploadLimit(1);
  const response = () => Object.assign(new EventEmitter(), {
    set(name, value) { this[name] = value; return this; },
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; return this; },
  });
  let admitted = 0;
  const first = response(), rejected = response();
  guard({}, first, () => admitted++);
  guard({}, rejected, () => admitted++);
  assert.equal(admitted, 1);
  assert.equal(rejected.code, 503);
  assert.equal(rejected["Retry-After"], "5");
  first.emit("finish");
  first.emit("close");
  const next = response();
  guard({}, next, () => admitted++);
  assert.equal(admitted, 2);
  guard({}, response(), () => assert.fail("double release exceeded capacity"));
  next.emit("close");
  guard({}, response(), () => admitted++);
  assert.equal(admitted, 3);
});

test("deployment configuration bounds pool size and preserves local development defaults", () => {
  const options = mongoOptions({});
  assert.equal(options.maxPoolSize, 10);
  assert.equal(options.minPoolSize, 0);
  assert.equal(options.serverSelectionTimeoutMS, 10000);
  assert.throws(() => mongoOptions({ MONGO_MAX_POOL_SIZE: "1000" }));
  assert.throws(() => mongoOptions({ MONGO_MAX_POOL_SIZE: "1.5" }));
  assert.equal(uploadLimit({}), 0);
  assert.equal(uploadLimit({ NODE_ENV: "production" }), 1);
  assert.throws(() => uploadLimit({ MAX_BUFFERED_UPLOADS: "20" }));
});

test("portfolio production rejects live Stripe keys and invalid origins", () => {
  const env = { NODE_ENV: "production", CLIENT_ORIGIN: "https://rently.example.com", STRIPE_TEST_MODE: "true" };
  assert.doesNotThrow(() => validateProduction({ ...env, STRIPE_SECRET_KEY: "sk_test_example" }));
  assert.doesNotThrow(() => validateProduction(env)); // Payments can remain disabled.
  assert.throws(() => validateProduction({ ...env, STRIPE_SECRET_KEY: "sk_live_example" }));
  for (const origin of ["http://rently.example.com", "https://rently.example.com/", "https://rently.example.com/path"]) {
    assert.throws(() => validateProduction({ ...env, CLIENT_ORIGIN: origin }));
  }
  assert.doesNotThrow(() => validateProduction({}));
});
