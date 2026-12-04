# Backend route matrix

All registrations read from the current source. Router-level and operation-specific middleware remain in their source files.

| Router | Method | Endpoint | Handler / inline middleware | Source line |
|---|---|---|---|---|
| authRoute.js | GET | /auth/authCheck | require("../middlewear/authMiddlewear").requireAuth, authController.authCheck | 6 |
| authRoute.js | POST | /auth/register | require("../middlewear/authRateLimit"), authController.registerPost | 7 |
| authRoute.js | POST | /auth/login | require("../middlewear/authRateLimit"), authController.loginPost | 8 |
| authRoute.js | POST | /auth/logout | authController.logout | 9 |
| authRoute.js | POST | /auth/forgot-password | require("../middlewear/passwordResetLimit"), reset.requestReset | 11 |
| authRoute.js | POST | /auth/reset-password/validate | require("../middlewear/authRateLimit"), reset.validateReset | 12 |
| authRoute.js | POST | /auth/reset-password | require("../middlewear/authRateLimit"), reset.resetPassword | 13 |
| houseRoute.js | GET | /house/rooms/:roomId/documents | roomDocuments.list | 11 |
| houseRoute.js | POST | /house/rooms/:roomId/documents | roomDocuments.authorize, roomDocuments.parseUpload, roomDocuments.upload | 12 |
| houseRoute.js | GET | /house/rooms/:roomId/documents/:documentId | require("../middlewear/validateRequest"), roomDocuments.read | 13 |
| houseRoute.js | DELETE | /house/rooms/:roomId/documents/:documentId | require("../middlewear/validateRequest"), roomDocuments.remove | 14 |
| houseRoute.js | GET | /house/getAllRooms | houseController.getAllRooms | 16 |
| houseRoute.js | POST | /house/addHouse | houseController.addHouse | 18 |
| houseRoute.js | GET | /house/getHouse | houseController.getHouse | 20 |
| houseRoute.js | DELETE | /house/deleteHouse/:id | houseController.deleteHouse | 22 |
| houseRoute.js | PATCH | /house/editHouseName/:id | houseController.updateHouse | 24 |
| houseRoute.js | POST | /house/addRoom/:houseId | houseController.addRoom | 26 |
| houseRoute.js | POST | /house/getRoom | houseController.getRooms | 28 |
| houseRoute.js | POST | /house/getRoomInfo | houseController.getRoomInfo | 30 |
| houseRoute.js | DELETE | /house/deleteRoom/:roomId | houseController.deleteRoom | 32 |
| houseRoute.js | PATCH | /house/updateRoom/:roomId | houseController.updateRoom | 34 |
| houseRoute.js | PATCH | /house/uploadImages/:houseId | upload.array("images", 3), houseController.uploadImages,  | 36 |
| houseRoute.js | PATCH | /house/deleteImage/:houseId | houseController.deleteImage | 42 |
| userRoute.js | PATCH | /users/editUser/:id | userController.editUser | 9 |
| userRoute.js | PATCH | /users/completeTutorial | userController.completeTutorial | 10 |
| userRoute.js | POST | /users/create-stripe-connect-link | authMiddlewear.requireRole("landlord"), userController.createConnectLink,  | 11 |
| userRoute.js | GET | /users/getMe | userController.getMe | 15 |
| userRoute.js | GET | /users/getStripeLoginLink | authMiddlewear.requireRole("landlord"),userController.getStripeLoginLink | 16 |
| userRoute.js | POST | /users/disconnect-stripe | authMiddlewear.requireRole("landlord"),userController.disconnectStripe | 17 |
| userRoute.js | GET | /users/getRentHistory | userController.getRentHistory | 18 |
| userRoute.js | GET | /users/downloadInvoice | userController.generateInvoice | 20 |
| tenantRoute.js | POST | /tenant/addTenant | tenantController.createTenant | 8 |
| tenantRoute.js | DELETE | /tenant/deleteTenant/:tenantId | tenantController.deleteTenant | 10 |
| tenantRoute.js | GET | /tenant/getTenant/:tenantId | tenantController.getTenantById | 12 |
| tenantRoute.js | GET | /tenant/house/:houseId | tenantController.getTenantsByHouseId | 14 |
| tenantRoute.js | POST | /tenant/addLivingWith/:tenantId | tenantController.addLivingWith | 16 |
| tenantRoute.js | DELETE | /tenant/removeLivingWith/:tenantId/:member | tenantController.removeLivingWith,  | 18 |
| tenantRoute.js | GET | /tenant/getAllTenants | tenantController.getAllTenants | 23 |
| rentRoute.js | GET | /rent/all | rentController.getAllRentRecords | 9 |
| rentRoute.js | POST | /rent/generate | rentController.generateRentRecords | 12 |
| rentRoute.js | GET | /rent/tenant/:tenantId | rentController.getTenantRentRecords | 15 |
| rentRoute.js | PUT | /rent/update/:rentPaymentId | rentController.updateRentPaymentStatus | 18 |
| rentRoute.js | POST | /rent/send-reminder/:rentPaymentId | rentController.sendReminder | 21 |
| rentRoute.js | GET | /rent/house-statistics/:houseId | rentController.getRentStatistics | 24 |
| rentRoute.js | GET | /rent/statistics | rentController.getRentStatistics | 26 |
| rentRoute.js | GET | /rent/statistics/house/:houseId | rentController.getRentStatistics | 27 |
| rentRoute.js | GET | /rent/statistics/tenant/:tenantId | rentController.getRentStatistics | 28 |
| rentRoute.js | GET | /rent/statistics/:tenantId | rentController.getRentStatistics | 30 |
| tenantPortalRoute.js | GET | /portal/getTenantResidentInfo | tenantPortalController.getTenantResidentInfo,  | 9 |
| tenantPortalRoute.js | POST | /portal/claim-invite | tenantPortalController.claimInvite | 14 |
| paymentRoute.js | POST | /payments/pay-rent | c.payRent | 4 |
| paymentRoute.js | GET | /payments/checkout-status | c.getCheckoutStatus | 5 |
| paymentRoute.js | POST | /payments/cancel-checkout | c.cancelCheckout | 6 |
| maintenanceRoute.js | GET | /maintenance | controller.list | 8 |
| maintenanceRoute.js | POST | /maintenance | requireRole("tenant"), controller.activeTenant, require("../middlewear/maintenanceLimit"), (req, res, next) => upload(req, res, error => error ? res.status(400).json({ success: false, message: "Upload up to 3 JPG, PNG or WEBP photos, each no larger than 5 MB" }) : next()), controller.create | 9 |
| maintenanceRoute.js | GET | /maintenance/:requestId | validate, controller.detail | 12 |
| maintenanceRoute.js | PATCH | /maintenance/:requestId/status | requireRole("landlord"), validate, controller.status | 13 |
| maintenanceRoute.js | POST | /maintenance/:requestId/comments | validate, controller.comment | 14 |
| maintenanceRoute.js | GET | /maintenance/:requestId/photos/:photoId | validate, controller.photo | 15 |

app.js additionally registers POST /webhooks/stripe (raw signed provider body), GET /health, and static GET /uploads/*.
