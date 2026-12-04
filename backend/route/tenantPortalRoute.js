const express = require("express");
const authMiddlewear = require("../middlewear/authMiddlewear");
const tenantPortalController = require("../controller/TenantPortalController");

const tenantPortalRouter = express.Router();

tenantPortalRouter.use(authMiddlewear.requireAuth, authMiddlewear.requireRole("tenant"));

tenantPortalRouter.get(
  "/getTenantResidentInfo",
  tenantPortalController.getTenantResidentInfo,
);

tenantPortalRouter.post("/claim-invite", tenantPortalController.claimInvite);
module.exports = tenantPortalRouter;
