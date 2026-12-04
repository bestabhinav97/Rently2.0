const express = require("express");
const router = express.Router();
const tenantController = require("../controller/tenantContoller.js");
const authMiddlewear = require("../middlewear/authMiddlewear.js");

router.use(authMiddlewear.requireAuth, authMiddlewear.requireRole("landlord"), require("../middlewear/validateRequest"));

router.post("/addTenant", tenantController.createTenant);

router.delete("/deleteTenant/:tenantId", tenantController.deleteTenant);

router.get("/getTenant/:tenantId", tenantController.getTenantById);

router.get("/house/:houseId", tenantController.getTenantsByHouseId);

router.post("/addLivingWith/:tenantId", tenantController.addLivingWith);

router.delete(
  "/removeLivingWith/:tenantId/:member",
  tenantController.removeLivingWith,
);

router.get("/getAllTenants", tenantController.getAllTenants);

module.exports = router;
