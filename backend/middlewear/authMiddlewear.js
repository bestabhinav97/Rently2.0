const User = require("../model/user");
const { verify } = require("../utils/session");
const { httpError } = require("../utils/errors");
module.exports.requireAuth = async (req, res, next) => {
  try {
    if (!req.cookies?.login) throw httpError(401, "Login required");
    const claims = verify(req.cookies.login);
    const user = await User.findById(claims.sub).select("-password");
    if (!user) throw httpError(401, "Account no longer exists");
    if ((claims.version || 0) !== (user.sessionVersion || 0)) throw httpError(401, "Your session has expired. Please log in again.");
    req.userId = user._id;
    req.user = user;
    next();
  } catch (error) { next(error); }
};
module.exports.requireRole = (role) => (req, res, next) => {
  if (req.user?.role !== role) return next(httpError(403, "This action is not available for your account"));
  next();
};
