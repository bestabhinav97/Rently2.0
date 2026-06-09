// routes/houseRoutes.js
const express = require("express");
const router = express.Router();
const houseController = require("../controller/houseController.js");
const authController = require("../controller/authController.js");
const authMiddlewear = require("../middlewear/authMiddlewear.js");
const upload = require("../middlewear/uploadMiddlewear.js");

router.use(authMiddlewear.requireAuth);

router.get("/getAllRooms", houseController.getAllRooms);

router.post("/addHouse", houseController.addHouse);

router.get("/getHouse", houseController.getHouse);

router.delete("/deleteHouse/:id", houseController.deleteHouse);

router.patch("/editHouseName/:id", houseController.updateHouse);

router.post("/addRoom/:houseId", houseController.addRoom);

router.post("/getRoom", houseController.getRooms);

router.post("/getRoomInfo", houseController.getRoomInfo);

router.delete("/deleteRoom/:roomId", houseController.deleteRoom);

router.patch("/updateRoom/:roomId", houseController.updateRoom);

router.patch(
  "/uploadImages/:houseId",
  upload.array("images", 3),
  houseController.uploadImages,
);

router.patch("/deleteImage/:houseId", houseController.deleteImage);

module.exports = router;
