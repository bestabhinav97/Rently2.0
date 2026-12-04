const express = require("express");
const userRouter = express.Router();
const authMiddlewear = require("../middlewear/authMiddlewear");
const userController = require("../controller/userController");

// Global Auth Middleware - Protects all routes below it
userRouter.use(authMiddlewear.requireAuth,require("../middlewear/validateRequest"));

userRouter.patch("/editUser/:id", userController.editUser);
userRouter.patch("/completeTutorial", userController.completeTutorial);
userRouter.post(
  "/create-stripe-connect-link",
  authMiddlewear.requireRole("landlord"), userController.createConnectLink,
);
userRouter.get("/getMe", userController.getMe);
userRouter.get("/getStripeLoginLink",authMiddlewear.requireRole("landlord"),userController.getStripeLoginLink);
userRouter.post("/disconnect-stripe",authMiddlewear.requireRole("landlord"),userController.disconnectStripe);
userRouter.get("/getRentHistory", userController.getRentHistory);

userRouter.get("/downloadInvoice", userController.generateInvoice);

module.exports = userRouter;
