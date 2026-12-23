const { randomBytes, createHash } = require("node:crypto");
const bcrypt = require("bcrypt");
const validator = require("validator");
const User = require("../model/user");
const mail = require("../utils/resetEmail");
const { cookieOptions } = require("../utils/session");
const { validPassword, message } = require("../utils/passwordPolicy");
const { httpError } = require("../utils/errors");
const invalidLink = "This reset link is invalid or has expired. Please request a new one.";
const hash = token => createHash("sha256").update(token).digest("hex");
const tokenQuery = token => {
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) throw httpError(400, invalidLink);
  return { isDemo: { $ne: true }, passwordResetHash: hash(token), passwordResetExpires: { $gt: new Date() } };
};
exports.requestReset = async (req, res, next) => {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    if (!validator.isEmail(email)) throw httpError(400, "Enter a valid email address");
    mail.assertConfigured();
    const token = randomBytes(32).toString("hex"), digest = hash(token);
    const user = await User.findOneAndUpdate({ email, isDemo: { $ne: true } }, { $set: {
      passwordResetHash: digest, passwordResetExpires: new Date(Date.now() + 30 * 60 * 1000),
    } });
    // Delivery happens outside the response, so SMTP timing/failure cannot reveal accounts.
    if (user) mail.sendPasswordReset(email, token).catch(async error => {
      console.error("Password reset email delivery failed:", error.code || "DELIVERY_FAILED");
      await User.updateOne({ _id: user._id, passwordResetHash: digest },
        { $unset: { passwordResetHash: 1, passwordResetExpires: 1 } }).catch(() => {});
    });
    res.set("Cache-Control", "no-store").json({ success: true,
      message: "If an account exists for that email, you will receive a password reset link. Check your inbox and spam folder." });
  } catch (error) { next(error); }
};
exports.validateReset = async (req, res, next) => {
  try {
    if (!await User.exists(tokenQuery(req.body.token))) throw httpError(400, invalidLink);
    res.set("Cache-Control", "no-store").json({ success: true });
  } catch (error) { next(error); }
};
exports.resetPassword = async (req, res, next) => {
  try {
    const query = tokenQuery(req.body.token);
    if (!validPassword(req.body.password)) throw httpError(400, message);
    const password = await bcrypt.hash(req.body.password, 10);
    query.passwordResetExpires = { $gt: new Date() };
    // Atomic consumption makes a link single-use even when requests arrive together.
    const user = await User.findOneAndUpdate(query, {
      $set: { password }, $inc: { sessionVersion: 1, __v: 1 },
      $unset: { passwordResetHash: 1, passwordResetExpires: 1 },
    });
    if (!user) throw httpError(400, invalidLink);
    res.clearCookie("login", cookieOptions).set("Cache-Control", "no-store")
      .json({ success: true, message: "Your password has been reset. Log in with your new password." });
  } catch (error) { next(error); }
};
