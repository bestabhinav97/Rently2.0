const House = require("../model/house.js");
const Room = require("../model/room.js");
const mongoose = require("mongoose");
const Tenant = require("../model/tenant.js");
const path = require("path");
const fs = require("fs");

// =========================
// HOUSES SECTION (SECURE)
// =========================

module.exports.addHouse = async (req, res, next) => {
  try {
    const { houseName, houseAddress, houseType } = req.body;

    if (!houseName) return next(new Error("HOUSE NAME IS REQUIRED"));
    if (!houseAddress) return next(new Error("HOUSE ADDRESS IS REQUIRED"));
    if (!houseType) return next(new Error("HOUSE TYPE IS REQUIRED"));

    const house = await House.create({
      landlordId: req.userId,
      name: houseName,
      address: houseAddress,
      type: houseType,
    });

    return res.status(201).json({ success: true, data: house });
  } catch (error) {
    next(error);
  }
};

module.exports.getHouse = async (req, res, next) => {
  const landlordId = req.userId;

  try {
    const houses = await House.find({ landlordId });

    const housesWithRoomCount = await Promise.all(
      houses.map(async (house) => {
        const roomCount = await Room.countDocuments({ houseId: house._id });
        const tenantCount = await Tenant.countDocuments({ houseId: house._id });

        return {
          ...house.toObject(),
          rooms: roomCount,
          tenantCount,
        };
      }),
    );

    return res.status(200).json({
      success: true,
      data: housesWithRoomCount,
    });
  } catch (error) {
    next(error);
  }
};

module.exports.deleteHouse = async (req, res, next) => {
  const { id: houseId } = req.params;
  const landlordId = req.userId;

  try {
    const deletedHouse = await House.findOneAndDelete({
      _id: houseId,
      landlordId,
    });

    if (!deletedHouse) {
      return res.status(404).json({
        success: false,
        message: "House not found or not authorized",
      });
    }

    return res.status(200).json({
      success: true,
      data: "HOUSE DELETED SUCCESSFULLY",
    });
  } catch (error) {
    next(error);
  }
};

module.exports.updateHouse = async (req, res, next) => {
  const landlordId = req.userId;
  const { id: houseId } = req.params;

  try {
    const house = await House.findOneAndUpdate(
      { _id: houseId, landlordId },
      { $set: req.body },
      { new: true },
    );

    if (!house) {
      return res.status(404).json({
        success: false,
        message: "HOUSE DOESN'T EXIST",
      });
    }

    return res.status(200).json({ success: true, data: house });
  } catch (error) {
    next(error);
  }
};

// =========================
// ROOMS SECTION (SECURE)
// =========================

module.exports.addRoom = async (req, res, next) => {
  try {
    const { houseId } = req.params;
    const { roomNumber, roomRent, roomNotes } = req.body;

    if (!mongoose.Types.ObjectId.isValid(houseId)) {
      return next(new Error("INVALID HOUSE ID"));
    }

    if (!roomNumber || !roomRent) {
      return next(new Error("ROOM NUMBER AND RENT ARE REQUIRED"));
    }

    // 🔐 ownership check
    const house = await House.findOne({
      _id: houseId,
      landlordId: req.userId,
    });

    if (!house) {
      return res.status(403).json({
        success: false,
        message: "Not allowed",
      });
    }

    const newRoom = await Room.create({
      houseId,
      roomNumber: roomNumber.trim().toUpperCase(),
      roomRent,
      roomNotes,
    });

    return res.status(201).json({
      success: true,
      data: newRoom,
    });
  } catch (error) {
    if (error.code === 11000) {
      error.status = 409;
      error.message = "ROOM ALREADY EXISTS IN THIS HOUSE";
    }
    next(error);
  }
};

module.exports.getRooms = async (req, res, next) => {
  const { houseId } = req.body;

  try {
    const house = await House.findOne({
      _id: houseId,
      landlordId: req.userId,
    });

    if (!house) {
      return res.status(403).json({
        success: false,
        message: "Not allowed",
      });
    }

    const rooms = await Room.find({ houseId });

    return res.status(200).json({
      success: true,
      data: rooms,
    });
  } catch (error) {
    next(error);
  }
};

module.exports.getAllRooms = async (req, res, next) => {
  try {
    const houses = await House.find({ landlordId: req.userId });

    const houseIds = houses.map((h) => h._id);

    const rooms = await Room.find({
      houseId: { $in: houseIds },
    }).populate("houseId");

    res.status(200).json({ success: true, data: rooms });
  } catch (error) {
    next(error);
  }
};

module.exports.getRoomInfo = async (req, res, next) => {
  const { houseId, roomId } = req.body;

  try {
    const house = await House.findOne({
      _id: houseId,
      landlordId: req.userId,
    });

    if (!house) {
      return res.status(403).json({
        success: false,
        message: "Not allowed",
      });
    }

    const roomInfo = await Room.findOne({
      _id: roomId,
      houseId,
    });

    if (!roomInfo) {
      return res.status(404).json({
        success: false,
        message: "ROOM CANNOT BE FOUND",
      });
    }

    return res.status(200).json({
      success: true,
      data: roomInfo,
    });
  } catch (error) {
    next(error);
  }
};

module.exports.deleteRoom = async (req, res, next) => {
  const { roomId } = req.params;

  try {
    const room = await Room.findById(roomId);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    const house = await House.findOne({
      _id: room.houseId,
      landlordId: req.userId,
    });

    if (!house) {
      return res.status(403).json({
        success: false,
        message: "Not allowed",
      });
    }

    await Room.findByIdAndDelete(roomId);

    return res.status(200).json({
      success: true,
      data: "ROOM DELETED SUCCESSFULLY",
    });
  } catch (error) {
    next(error);
  }
};

module.exports.updateRoom = async (req, res, next) => {
  const { roomId } = req.params;
  const updateDetails = req.body;

  try {
    const room = await Room.findById(roomId);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    const house = await House.findOne({
      _id: room.houseId,
      landlordId: req.userId,
    });

    if (!house) {
      return res.status(403).json({
        success: false,
        message: "Not allowed",
      });
    }

    const updatedRoom = await Room.findByIdAndUpdate(roomId, updateDetails, {
      new: true,
    });

    return res.status(200).json({
      success: true,
      data: updatedRoom,
    });
  } catch (error) {
    next(error);
  }
};

// =========================
// IMAGES (SECURE)
// =========================

module.exports.uploadImages = async (req, res, next) => {
  try {
    const { houseId } = req.params;

    const house = await House.findOne({
      _id: houseId,
      landlordId: req.userId,
    });

    if (!house) {
      return res.status(403).json({ message: "Not allowed" });
    }

    const imagePaths = req.files.map((file) => `/uploads/${file.filename}`);

    if (house.images.length + imagePaths.length > 3) {
      return res.status(400).json({
        message: "Maximum 3 images allowed",
      });
    }

    house.images.push(...imagePaths);
    await house.save();

    res.status(200).json({
      message: "Images uploaded successfully",
      images: house.images,
    });
  } catch (error) {
    next(error);
  }
};

module.exports.deleteImage = async (req, res, next) => {
  try {
    const { houseId } = req.params;
    const { imagePath } = req.body;

    const house = await House.findOne({
      _id: houseId,
      landlordId: req.userId,
    });

    if (!house) {
      return res.status(403).json({ message: "Not allowed" });
    }

    house.images = house.images.filter((img) => img !== imagePath);
    await house.save();

    const fileName = imagePath.replace("/uploads/", "");
    const filePath = path.join(__dirname, "..", "uploads", fileName);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.status(200).json({
      message: "Image deleted",
      images: house.images,
    });
  } catch (error) {
    next(error);
  }
};
