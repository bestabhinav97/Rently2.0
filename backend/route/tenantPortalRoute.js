const express = require("express");
const authMiddlewear = require("../middlewear/authMiddlewear");
const tenantPortalController = require("../controller/TenantPortalController");

const tenantPortalRouter = express.Router();

tenantPortalRouter.use(authMiddlewear.requireAuth);

tenantPortalRouter.get(
  "/getTenantResidentInfo",
  tenantPortalController.getTenantResidentInfo,
);

module.exports = tenantPortalRouter;
