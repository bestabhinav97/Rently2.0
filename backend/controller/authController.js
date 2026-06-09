const User = require("../model/user.js");
const jwt = require("jsonwebtoken");

// REGISTER
module.exports.registerPost = async (req, res, next) => {
  const { firstName, lastName, email, password } = req.body;

  try {
    const user = await User.create({ firstName, lastName, email, password });

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.log(error);

    // duplicate key error (MongoDB)
    if (error.code === 11000) {
      error.statusCode = 400;
      error.message = "User already exists";
    }

    return next(error); // 👈 send to global error handler
  }
};

const maxAge = 3 * 24 * 60 * 60 * 1000; // ms for cookie

const createToken = (id) => {
  return jwt.sign({ _id: id }, "jwttoken", { expiresIn: "3d" }); // string for jwt
};

// LOGIN
module.exports.loginPost = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const resultUser = await User.login(email, password);

    if (!resultUser) {
      const err = new Error("Invalid credentials");
      err.statusCode = 401;
      return next(err);
    }

    const token = createToken(resultUser._id);

    res.cookie("login", token, {
      maxAge,
      httpOnly: true,
      secure: false,
    });

    return res.status(200).json({
      success: true,
      data: resultUser,
    });
  } catch (error) {
    return next(error);
  }
};

// AUTH CHECK
module.exports.authCheck = async (req, res, next) => {
  try {
    const reqToken = req.cookies.login;

    if (!reqToken) {
      const err = new Error("Unauthorized, login required");
      err.statusCode = 401;
      return next(err);
    }

    const decoded = jwt.verify(reqToken, "jwttoken");

    return res.status(200).json({
      success: true,
      userId: decoded._id,
    });
  } catch (error) {
    error.statusCode = 401;
    error.message = "Invalid token";
    return next(error);
  }
};

// LOGOUT
module.exports.logout = async (req, res, next) => {
  try {
    res.clearCookie("login", {
      httpOnly: true,
    });

    return res.status(200).json({
      success: true,
      data: "Logged out successfully",
    });
  } catch (error) {
    return next(error);
  }
};
