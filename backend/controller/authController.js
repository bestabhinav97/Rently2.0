const User = require("../model/user.js");
const jwt = require("jsonwebtoken");
const Tenant = require("../model/tenant.js");

// REGISTER
module.exports.registerPost = async (req, res, next) => {
  const { firstName, lastName, email, password, inviteCode } = req.body;
  console.log(inviteCode, email);

  try {
    // 1. check existing user
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    let tenant = null;

    // 2. validate invite FIRST (important change)
    if (inviteCode) {
      tenant = await Tenant.findOne({ inviteToken: inviteCode });

      if (!tenant) {
        return res.status(400).json({
          success: false,
          message: "Invalid invite code",
        });
      }

      if (tenant.tenantUserId) {
        return res.status(400).json({
          success: false,
          message: "Tenant already registered",
        });
      }
    }

    // 3. create user only after validation passes
    const user = await User.create({
      firstName,
      lastName,
      email,
      password,
    });

    let role = "landlord";

    // 4. link tenant if valid
    if (tenant) {
      tenant.tenantUserId = user._id;
      await tenant.save();

      role = "tenant";
    }

    user.role = role;
    await user.save();

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.log(error);

    if (error.code === 11000) {
      error.statusCode = 400;
      error.message = "User already exists";
    }

    return next(error);
  }
};

const maxAge = 3 * 24 * 60 * 60 * 1000; // ms for cookie

const createToken = (resultUser) => {
  return jwt.sign(
    {
      user: resultUser, // optional
    },
    "jwttoken",
    { expiresIn: "7d" },
  ); // string for jwt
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

    const token = createToken(resultUser);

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
    console.log("DECODED", decoded);

    return res.status(200).json({
      success: true,
      user: decoded,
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
