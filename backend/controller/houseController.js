const House = require("../model/house.js");
const Room = require("../model/room.js");
const mongoose = require("mongoose");
const Tenant = require("../model/tenant.js");
const path = require("path");
const fs = require("fs");

// HOUSES SECTION

module.exports.addHouse = async (req, res, next) => {
  try {
    const { houseName, houseAddress, houseType } = req.body;

    if (!houseName) {
      const error = new Error("HOUSE NAME IS REQUIRED");
      error.status = 400;
      return next(error);
    }
    if (!houseAddress) {
      const error = new Error("HOUSE ADDRESS IS REQUIRED");
      error.status = 400;
      return next(error);
    }
    if (!houseType) {
      const error = new Error("HOUSE TYPE IS REQUIRED");
      error.status = 400;
      return next(error);
    }

    const house = await House.create({
      userId: req.userId,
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
  const userId = req.userId;
  try {
    const houses = await House.find({ userId });

    // Get room count for each house
    const housesWithRoomCount = await Promise.all(
      houses.map(async (house) => {
        const roomCount = await Room.countDocuments({ houseId: house._id });
        const tenantCount = await Tenant.countDocuments({ houseId: house._id });
        return {
          ...house.toObject(),
          rooms: roomCount,
          tenantCount: tenantCount,
        };
      }),
    );

    return res.status(200).json({ success: true, data: housesWithRoomCount });
  } catch (error) {
    next(error);
  }
};

module.exports.deleteHouse = async (req, res, next) => {
  const { id: houseId } = req.params;

  try {
    // 1. Change this to findByIdAndDelete so it triggers our pre-hook!
    // The pre-hook will automatically handle deleting Rooms, Tenants, and Payments.
    const deletedHouse = await House.findByIdAndDelete(houseId);

    // 2. Check if a house was actually found and deleted
    if (!deletedHouse) {
      const error = new Error("House not found or not authorized");
      error.status = 404;
      return next(error);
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
  const userId = req.userId;
  const { id: houseId } = req.params;

  try {
    const house = await House.findOneAndUpdate(
      { _id: houseId, userId },
      { $set: req.body },
      { new: true },
    );

    if (!house) {
      const error = new Error("HOUSE DOESN'T EXIST");
      error.status = 404;
      return next(error);
    }

    return res.status(200).json({ success: true, data: house });
  } catch (error) {
    next(error);
  }
};

// ROOMS SECTION

module.exports.addRoom = async (req, res, next) => {
  try {
    const { houseId } = req.params;
    const { roomNumber, roomRent, roomNotes } = req.body;

    // Validate houseId
    if (!mongoose.Types.ObjectId.isValid(houseId)) {
      const error = new Error("INVALID HOUSE ID");
      error.status = 400;
      return next(error);
    }

    if (!roomNumber || !roomRent) {
      const error = new Error("ROOM NUMBER AND RENT ARE REQUIRED");
      error.status = 400;
      return next(error);
    }

    // Normalize roomNumber
    const normalizedRoomNumber = roomNumber.trim().toUpperCase();

    const newRoom = await Room.create({
      houseId: new mongoose.Types.ObjectId(houseId),
      roomNumber: normalizedRoomNumber,
      roomRent,
      roomNotes,
    });

    return res.status(201).json({
      success: true,
      data: newRoom,
    });
  } catch (error) {
    // Catch duplicate key error from MongoDB
    if (error.code === 11000) {
      error.message = "ROOM ALREADY EXISTS IN THIS HOUSE";
      error.status = 409;
    }
    next(error);
  }
};

module.exports.getRooms = async (req, res, next) => {
  const { houseId } = req.body;

  try {
    const rooms = await Room.find({
      houseId: new mongoose.Types.ObjectId(houseId),
    });

    if (!rooms || rooms.length === 0) {
      return res.status(200).json({ success: false, data: "NO ADDED ROOMS" });
    }

    return res.status(200).json({ success: true, data: rooms });
  } catch (error) {
    next(error);
  }
};

// controllers/roomController.js

module.exports.getAllRooms = async (req, res) => {
  try {
    const rooms = await Room.find().populate("houseId"); // adjust populate as needed

    res.status(200).json({ success: true, data: rooms });
  } catch (error) {
    next(error);
  }
};

module.exports.getRoomInfo = async (req, res, next) => {
  const { houseId, roomId } = req.body;
  try {
    let roomInfo = await Room.findOne({
      houseId: new mongoose.Types.ObjectId(houseId),
      _id: new mongoose.Types.ObjectId(roomId),
    });

    if (!roomInfo) {
      const error = new Error("ROOM CANNOT BE FOUND");
      error.status = 404; // Changed from 200 to 404 since it's a structural resource error
      return next(error);
    }

    return res.status(200).json({ success: true, data: roomInfo });
  } catch (error) {
    next(error);
  }
};

module.exports.deleteRoom = async (req, res, next) => {
  const { roomId } = req.params;
  try {
    // Change this to findByIdAndDelete to trigger our automatic cleanup hook!
    const deletedRoom = await Room.findByIdAndDelete(roomId);

    if (!deletedRoom) {
      const error = new Error("Room not found");
      error.status = 404;
      return next(error);
    }

    return res
      .status(200)
      .json({ success: true, data: "ROOM DELETED SUCCESSFULLY" });
  } catch (error) {
    next(error);
  }
};

module.exports.updateRoom = async (req, res, next) => {
  const { roomId } = req.params;
  const updateDetails = req.body;

  try {
    // Get current room
    const currentRoom = await Room.findById(roomId);

    if (!currentRoom) {
      const error = new Error("Room not found");
      error.status = 404;
      return next(error);
    }

    // Check room number uniqueness only if it's being changed
    if (
      updateDetails.roomNumber &&
      updateDetails.roomNumber !== currentRoom.roomNumber
    ) {
      const existingRoom = await Room.findOne({
        roomNumber: updateDetails.roomNumber,
        _id: { $ne: roomId }, // exclude current room
      });

      if (existingRoom) {
        return res.status(409).json({
          success: false,
          message: `Room number ${updateDetails.roomNumber} already exists`,
        });
      }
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

module.exports.uploadImages = async (req, res, next) => {
  try {
    const { houseId } = req.params;

    const house = await House.findById(houseId);

    if (!house) {
      return res.status(404).json({
        message: "House not found",
      });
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

    const house = await House.findById(houseId);

    if (!house) {
      return res.status(404).json({
        message: "House not found",
      });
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
