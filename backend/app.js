require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");
const deployment = require("./utils/deploymentConfig");
deployment.validateProduction();
mongoose.set("transactionAsyncLocalStorage", true);
const app = express();
app.set("trust proxy", deployment.proxyTrust());
app.disable("x-powered-by");
const origin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
app.post("/webhooks/stripe", express.raw({ type: "application/json" }),
  require("./controller/paymentController").handleStripeWebhook);
app.use(cors({ origin, credentials: true }));
app.use((req, res, next) => {
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && req.headers.origin && req.headers.origin !== origin) {
    return res.status(403).json({ success: false, message: "Request origin is not allowed" });
  }
  next();
});
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: false, limit: "100kb" }));
app.use((req, res, next) => { req.body ||= {}; next(); });
app.use(cookieParser());
app.use("/uploads", express.static(process.env.UPLOAD_DIR || path.join(__dirname, "uploads"), { dotfiles: "deny" }));
app.get("/health", (req, res) => res.status(mongoose.connection.readyState === 1 ? 200 : 503)
  .json({ success: mongoose.connection.readyState === 1 }));
app.use("/auth", require("./route/authRoute"));
app.use("/house", require("./route/houseRoute"));
app.use("/users", require("./route/userRoute"));
app.use("/tenant", require("./route/tenantRoute"));
app.use("/rent", require("./route/rentRoute"));
app.use("/portal", require("./route/tenantPortalRoute"));
app.use("/payments", require("./route/paymentRoute"));
app.use("/maintenance", require("./route/maintenanceRoute"));
app.use((req, res) => res.status(404).json({ success: false, message: "Endpoint not found" }));
app.use(require("./middlewear/globalErrorMiddlewear"));
if (require.main === module) {
  if (!process.env.MONGO_URL) throw new Error("Set MONGO_URL in backend/.env");
  mongoose.connect(process.env.MONGO_URL, deployment.mongoOptions()).then(async () => {
    await require("./utils/migrateTenantStatus")();
    const server = app.listen(process.env.PORT || 3000, () => console.log("Rently API is ready"));
    let stopping = false;
    const shutdown = () => {
      if (stopping) return;
      stopping = true;
      // Bound the drain inside Compose's 35s grace period, including slow uploads.
      const deadline = setTimeout(() => {
        server.closeAllConnections();
        process.exit(1);
      }, 30000);
      deadline.unref();
      server.close(() => mongoose.disconnect().then(() => {
        clearTimeout(deadline);
        process.exit(0);
      }).catch(() => process.exit(1)));
    };
    process.once("SIGTERM", shutdown);
    process.once("SIGINT", shutdown);
  }).catch(async (error) => {
    console.error("Database connection or schema initialization failed:", error.message);
    await mongoose.disconnect();
    process.exitCode = 1;
  });
}
module.exports = app;
