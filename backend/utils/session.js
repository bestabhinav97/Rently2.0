const jwt = require("jsonwebtoken");
const { randomBytes } = require("node:crypto");
const { httpError } = require("./errors");
if (process.env.NODE_ENV === "production" && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)) {
  throw new Error("JWT_SECRET must contain at least 32 characters in production");
}
const secret = process.env.JWT_SECRET || randomBytes(48).toString("hex");
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};
const publicUser = (user) => {
  const data = user.toObject ? user.toObject() : { ...user };
  delete data.password;
  delete data.passwordResetHash;
  delete data.passwordResetExpires;
  delete data.sessionVersion;
  return data;
};
const sign = (user) => jwt.sign({ sub: String(user._id), version: user.sessionVersion || 0 }, secret, { expiresIn: "7d" });
const verify = (token) => {
  try { return jwt.verify(token, secret, { algorithms: ["HS256"] }); }
  catch { throw httpError(401, "Your session has expired. Please log in again."); }
};
module.exports = { cookieOptions, publicUser, sign, verify };
