// routes/authRoutes.js
const express = require("express");
const router = express.Router();
const authController = require("../controller/authController.js");

router.get("/authCheck", require("../middlewear/authMiddlewear").requireAuth, authController.authCheck);
router.post("/register", require("../middlewear/authRateLimit"), authController.registerPost);
router.post("/login", require("../middlewear/authRateLimit"), authController.loginPost);
router.post("/logout", authController.logout);
const reset = require("../controller/passwordResetController");
router.post("/forgot-password", require("../middlewear/passwordResetLimit"), reset.requestReset);
router.post("/reset-password/validate", require("../middlewear/authRateLimit"), reset.validateReset);
router.post("/reset-password", require("../middlewear/authRateLimit"), reset.resetPassword);

module.exports = router;
