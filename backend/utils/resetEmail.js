const nodemailer = require("nodemailer");
const { httpError } = require("./errors");
let transport;
function configuration() {
  const { SMTP_HOST, SMTP_USER, SMTP_PASSWORD, MAIL_FROM } = process.env;
  const port = Number(process.env.SMTP_PORT || 587);
  let origin;
  try { origin = new URL(process.env.CLIENT_ORIGIN || "http://localhost:5173"); } catch { /* validated below */ }
  if (!SMTP_HOST || !MAIL_FROM || !Number.isInteger(port) || port < 1 || port > 65535
    || Boolean(SMTP_USER) !== Boolean(SMTP_PASSWORD) || !origin
    || !["http:", "https:"].includes(origin.protocol)
    || (process.env.NODE_ENV === "production" && origin.protocol !== "https:")) {
    throw httpError(503, "Password recovery is temporarily unavailable. Please try again later.");
  }
  return { host: SMTP_HOST, port, from: MAIL_FROM, origin: origin.origin,
    secure: process.env.SMTP_SECURE === "true" || port === 465,
    ...(SMTP_USER && { auth: { user: SMTP_USER, pass: SMTP_PASSWORD } }) };
}
function assertConfigured() { configuration(); }
async function sendPasswordReset(email, token) {
  const { from, origin, ...smtp } = configuration();
  transport ||= nodemailer.createTransport({ ...smtp, requireTLS: !smtp.secure,
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000 });
  // A fragment keeps the secret out of HTTP access logs and referrer headers.
  const url = new URL("/reset-password", origin);
  url.hash = new URLSearchParams({ token }).toString();
  const link = url.href;
  const result = await transport.sendMail({ from, to: email, subject: "Reset your Rently password",
    text: `A password reset was requested for your Rently account.\n\nChoose a new password: ${link}\n\nThis link expires in 30 minutes and works once. If you did not request it, ignore this email. Your password has not changed.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:32px;color:#172033"><h1 style="font-size:24px">Reset your password</h1><p>A password reset was requested for your Rently account.</p><p style="margin:28px 0"><a href="${link}" style="background:#4f46e5;color:#fff;padding:14px 22px;border-radius:8px;text-decoration:none">Choose a new password</a></p><p>This link expires in 30 minutes and works once.</p><p>If you did not request this, ignore this email. Your password has not changed.</p><p style="color:#64748b">Rently · Rental management made simple</p></div>` });
  if (!result.accepted?.length) throw new Error("Reset email was not accepted");
}
module.exports = { assertConfigured, sendPasswordReset };
