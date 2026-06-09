const express = require("express");
const userRouter = express.Router();
const authMiddlewear = require("../middlewear/authMiddlewear");
const userController = require("../controller/userController");
userRouter.use(authMiddlewear.requireAuth);
userRouter.patch("/editUser/:id", userController.editUser);
userRouter.patch("/completeTutorial", userController.completeTutorial);

module.exports = userRouter;
