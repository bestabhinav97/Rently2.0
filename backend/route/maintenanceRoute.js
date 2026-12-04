const router = require("express").Router();
const multer = require("multer");
const { requireAuth, requireRole } = require("../middlewear/authMiddlewear");
const validate = require("../middlewear/validateRequest");
const controller = require("../controller/maintenanceController");
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 3, fields: 4, fieldSize: 16000 } }).array("photos", 3);
router.use(requireAuth, validate);
router.get("/", controller.list);
router.post("/", requireRole("tenant"), controller.activeTenant,
  require("../middlewear/maintenanceLimit"),
  require("../middlewear/bufferedUploadLimit"),
  (req, res, next) => upload(req, res, error => error ? res.status(400).json({ success: false, message: "Upload up to 3 JPG, PNG or WEBP photos, each no larger than 5 MB" }) : next()), controller.create);
router.get("/:requestId", validate, controller.detail);
router.patch("/:requestId/status", requireRole("landlord"), validate, controller.status);
router.post("/:requestId/comments", validate, controller.comment);
router.get("/:requestId/photos/:photoId", validate, controller.photo);
module.exports = router;
