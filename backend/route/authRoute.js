// routes/authRoutes.js
const express = require("express");
const router = express.Router();
const authController = require("../controller/authController.js");
const limit = require("../middlewear/authRateLimit");

router.get("/demo", authController.demoAvailability);
router.post("/demo", limit, authController.demoLogin);
router.get("/authCheck", require("../middlewear/authMiddlewear").requireAuth, authController.authCheck);
router.post("/register", limit, authController.registerPost);
router.post("/login", limit, authController.loginPost);
router.post("/logout", authController.logout);
const reset = require("../controller/passwordResetController");
router.post("/forgot-password", require("../middlewear/passwordResetLimit"), reset.requestReset);
router.post("/reset-password/validate", limit, reset.validateReset);
router.post("/reset-password", limit, reset.resetPassword);

module.exports = router;
