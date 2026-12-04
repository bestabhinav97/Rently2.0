const { MongoMemoryReplSet } = require("mongodb-memory-server");
const mongoose = require("mongoose");
const express = require("express");
const { createHmac, timingSafeEqual } = require("node:crypto");
const sessions = new Map(), keys = new Map();
const outbox = [];
const mailState = { fail: false };
let count = 0;
const stripe = {
  accounts: {
    create: async () => ({ id: "acct_test_rently" }),
    retrieve: async () => ({ id: "acct_test_rently", details_submitted: true, charges_enabled: true, payouts_enabled: true }),
    createLoginLink: async () => ({ url: process.env.CLIENT_ORIGIN + "/settings?tab=payment" }),
  },
  accountLinks: { create: async () => ({ url: process.env.CLIENT_ORIGIN + "/settings?tab=payment&status=success" }) },
  checkout: { sessions: {
    create: async (args, options) => {
      if (keys.has(options.idempotencyKey)) return keys.get(options.idempotencyKey);
      const id = "cs_test_" + (++count);
      const price = args.line_items[0].price_data;
      const session = { id, status: "open", payment_status: "unpaid", amount_total: price.unit_amount, currency: price.currency,
        metadata: args.metadata, created: Math.floor(Date.now()/1000), expires_at: Math.floor(Date.now()/1000)+86400,
        payment_intent: "pi_test_" + count, url: `http://127.0.0.1:${process.env.PORT}/__test/checkout/${id}`,
        success_url: args.success_url.replace("{CHECKOUT_SESSION_ID}", id), cancel_url: args.cancel_url.replace("{CHECKOUT_SESSION_ID}", id) };
      sessions.set(id, session); keys.set(options.idempotencyKey, session); return session;
    },
    retrieve: async id => { if (!sessions.has(id)) throw new Error("Unknown test checkout"); return sessions.get(id); },
    expire: async id => { const session = sessions.get(id); session.status = "expired"; return session; },
  } },
  webhooks: { constructEvent: (body, signature, secret) => {
    const expected = createHmac("sha256", secret).update(body).digest("hex");
    if (typeof signature !== "string" || signature.length !== expected.length || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) throw new Error("Invalid signature");
    return JSON.parse(body.toString());
  } },
};
async function start({ port = 0, origin = "http://localhost:5173" } = {}) {
  process.env.NODE_ENV = "test";
  process.env.CLIENT_ORIGIN = origin;
  process.env.JWT_SECRET = "isolated-test-secret-that-is-over-thirty-two-characters";
  process.env.STRIPE_SECRET_KEY = "test-adapter-only";
  process.env.STRIPE_WEBHOOK_SECRET = "test-webhook-secret";
  process.env.SMTP_HOST = "isolated-mail-adapter";
  process.env.SMTP_PORT = "587";
  process.env.SMTP_USER = "test";
  process.env.SMTP_PASSWORD = "test";
  process.env.MAIL_FROM = "Rently <no-reply@example.com>";
  // Capture the real email template without contacting any mail provider.
  require("nodemailer").createTransport = () => ({ sendMail: async message => {
    if (mailState.fail) throw Object.assign(new Error("Test delivery failure"), { code: "TEST_DELIVERY_FAILURE" });
    outbox.push(message); return { accepted: [message.to] };
  } });
  const testRoot = await require("fs").promises.mkdtemp(require("path").join(require("os").tmpdir(), "rently-test-uploads-"));
  process.env.UPLOAD_DIR = require("path").join(testRoot, "images");
  process.env.ROOM_DOCUMENT_DIR = require("path").join(testRoot, "documents");
  process.env.MAINTENANCE_UPLOAD_DIR = require("path").join(testRoot, "maintenance");
  await require("fs").promises.mkdir(process.env.UPLOAD_DIR);
  const repl = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: "wiredTiger" } });
  await mongoose.connect(repl.getUri(), { dbName: "rently_isolated_test" });
  const stripePath = require.resolve("../utils/stripe");
  require.cache[stripePath] = { id: stripePath, filename: stripePath, loaded: true, exports: () => stripe };
  let app;
  try {
    app = require("../app");
    await Promise.all(["user", "house", "Room", "tenant", "RentPayment", "Payment", "MaintenanceRequest"].map(name => mongoose.model(name).init()));
  } catch (error) {
    await mongoose.disconnect();
    await repl.stop();
    throw error;
  }
  const wrapper = express();
  wrapper.get("/__test/mail", (req, res) => res.json(outbox.filter(message => message.to === req.query.email)));
  wrapper.get("/__test/checkout/:id", (req,res) => {
    const session = sessions.get(req.params.id);
    if (!session) return res.sendStatus(404);
    res.send(`<html><body><h1>Test checkout</h1><p>Amount: INR ${(session.amount_total/100).toFixed(2)}</p><form action="/__test/complete/${session.id}" method="post"><button>Complete test payment</button></form><a href="${session.cancel_url}">Cancel</a></body></html>`);
  });
  wrapper.post("/__test/complete/:id", async (req,res,next) => {
    try {
      const session = sessions.get(req.params.id);
      session.status = "complete"; session.payment_status = "paid";
      await require("../utils/fulfillPayment")(session);
      res.redirect(session.success_url);
    } catch(error) { next(error); }
  });
  wrapper.use(app);
  const server = await new Promise(resolve => { const listening = wrapper.listen(port, "127.0.0.1", () => resolve(listening)); });
  process.env.PORT = String(server.address().port);
  return { base: `http://127.0.0.1:${server.address().port}`, stripe, sessions, outbox, mailState, close: async () => {
    await new Promise(resolve => server.close(resolve)); await mongoose.disconnect(); await repl.stop();
    const fs=require("fs"), path=require("path"), temp=require("os").tmpdir();
    const directory=path.resolve(testRoot), relative=path.relative(path.resolve(temp),directory);
    if (relative.startsWith("..") || path.isAbsolute(relative) || !path.basename(directory).startsWith("rently-test-uploads-")) throw new Error("Unsafe test cleanup path");
    await fs.promises.rm(directory,{recursive:true,force:true});
  } };
}
module.exports = { start };
