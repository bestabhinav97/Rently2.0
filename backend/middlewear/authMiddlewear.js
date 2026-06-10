const jwt = require("jsonwebtoken");

module.exports.requireAuth = (req, res, next) => {
  try {
    const token = req.cookies.login;

    if (!token) {
      const err = new Error("Login required");
      err.statusCode = 401;
      return next(err);
    }

    const decoded = jwt.verify(token, "jwttoken");
    console.log("DECODED MIDDLEWEAR, ", decoded);

    req.userId = decoded.user._id;
    next();
  } catch (error) {
    console.log("JWT error:", error.message);
    const err = new Error("Invalid token");
    err.statusCode = 401;
    return next(err);
  }
};
