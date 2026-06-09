// routes/authRoutes.js
const express = require("express");
const router = express.Router();
const authController = require("../controller/authController.js");

router.get("/authCheck", authController.authCheck);
router.post("/register", authController.registerPost);
router.post("/login", authController.loginPost);
router.post("/logout", authController.logout);

module.exports = router;
