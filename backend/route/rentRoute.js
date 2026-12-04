const express = require("express");
const rentController = require("../controller/rentController.js");
const authMiddlewear = require("../middlewear/authMiddlewear.js");

const router = express.Router();

router.use(authMiddlewear.requireAuth, authMiddlewear.requireRole("landlord"), require("../middlewear/validateRequest"));

router.get("/all", rentController.getAllRentRecords);

// Generate 12 months of rent records for a tenant
router.post("/generate", rentController.generateRentRecords);

// Get all rent records for a specific tenant
router.get("/tenant/:tenantId", rentController.getTenantRentRecords);

// Update rent payment status (mark as paid/unpaid)
router.put("/update/:rentPaymentId", rentController.updateRentPaymentStatus);

// Send reminder via email or phone
router.post("/send-reminder/:rentPaymentId", rentController.sendReminder);

// Get rent statistics for tenant or house
router.get("/house-statistics/:houseId", rentController.getRentStatistics);

router.get("/statistics", rentController.getRentStatistics);
router.get("/statistics/house/:houseId", rentController.getRentStatistics);
router.get("/statistics/tenant/:tenantId", rentController.getRentStatistics);

router.get("/statistics/:tenantId", rentController.getRentStatistics);
module.exports = router;
