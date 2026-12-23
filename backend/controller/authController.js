const User = require("../model/user");
const Tenant = require("../model/tenant");
const mongoose = require("mongoose");
const validator = require("validator");
const { httpError } = require("../utils/errors");
const { cookieOptions, publicUser, sign } = require("../utils/session");
const { validPassword, message: passwordMessage } = require("../utils/passwordPolicy");
const { emails: demoEmails } = require("../utils/demoAccounts");

const startSession = (res, user) => {
  res.set("Cache-Control", "no-store");
  res.cookie("login", sign(user), { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
  res.json({ success: true, data: publicUser(user) });
};

module.exports.demoAvailability = async (req, res, next) => {
  try {
    const accounts = await User.countDocuments({
      isDemo: true,
      $or: Object.entries(demoEmails).map(([role, email]) => ({ role, email })),
    });
    res.set("Cache-Control", "no-store").json({ success: true, enabled: accounts === 2 });
  } catch (error) { next(error); }
};

module.exports.demoLogin = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (role !== "landlord" && role !== "tenant") throw httpError(400, "Choose a demo role");
    const user = await User.findOne({ email: demoEmails[role], role, isDemo: true });
    if (!user) throw httpError(503, "This demo is currently unavailable");
    startSession(res, user);
  } catch (error) { next(error); }
};

module.exports.registerPost = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, inviteCode } = req.body;
    if ([firstName, lastName, email, password].some((value) => typeof value !== "string" || !value.trim())) {
      throw httpError(400, "All fields are required");
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (!validator.isEmail(normalizedEmail)) throw httpError(400, "Enter a valid email");
    if (Object.values(demoEmails).includes(normalizedEmail)) throw httpError(409, "This email is reserved for the demo");
    if (!validPassword(password)) {
      throw httpError(400, passwordMessage);
    }
    if (inviteCode != null && typeof inviteCode !== "string") throw httpError(400, "Invalid invite code");
    let user;
    await mongoose.connection.transaction(async () => {
      if (await User.exists({ email: normalizedEmail })) throw httpError(409, "An account with this email already exists");
      let tenant;
      if (inviteCode?.trim()) {
        tenant = await Tenant.findOne({ inviteToken: inviteCode.trim().toUpperCase(), status: { $ne: "moved-out" } });
        if (!tenant || tenant.tenantUserId || await User.exists({ _id: tenant.landlordId, isDemo: true })) {
          throw httpError(400, "Invalid or already used invite code");
        }
        if (tenant.email !== normalizedEmail) throw httpError(400, "Use the email address on your landlord's invitation");
      }
      user = await User.create({
        firstName: firstName.trim(), lastName: lastName.trim(), email: normalizedEmail,
        password, role: tenant ? "tenant" : "landlord",
      });
      if (tenant) {
        const claimed = await Tenant.updateOne(
          { _id: tenant._id, tenantUserId: null }, { $set: { tenantUserId: user._id } },
        );
        if (!claimed.modifiedCount) throw httpError(409, "Invite code has already been used");
      }
    });
    res.status(201).json({ success: true, data: publicUser(user) });
  } catch (error) { next(error); }
};
module.exports.loginPost = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      throw httpError(400, "Email and password are required");
    }
    const user = await User.login(email.trim().toLowerCase(), password);
    startSession(res, user);
  } catch (error) { next(error); }
};
module.exports.authCheck = (req, res) => res.json({ success: true, data: publicUser(req.user) });
module.exports.logout = (req, res) => {
  res.clearCookie("login", cookieOptions);
  res.json({ success: true, message: "Logged out successfully" });
};
