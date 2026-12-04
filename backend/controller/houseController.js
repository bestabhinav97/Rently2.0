const House = require("../model/house.js");
const Room = require("../model/room.js");
const mongoose = require("mongoose");
const Tenant = require("../model/tenant.js");
const path = require("path");
const fs = require("fs");
const Payment = require("../model/payment");
const { httpError } = require("../utils/errors");

// =========================
// HOUSES SECTION (SECURE)
// =========================

module.exports.addHouse = async (req, res, next) => {
  try {
    const { houseName, houseAddress, houseType } = req.body;

    const requiredFields = [
      { key: "houseName", label: "HOUSE NAME" },
      { key: "houseAddress", label: "HOUSE ADDRESS" },
      { key: "houseType", label: "HOUSE TYPE" },
    ];

    for (const field of requiredFields) {
      if (typeof req.body[field.key] !== "string" || !req.body[field.key].trim()) {
        const err = new Error(`${field.label} IS REQUIRED`);
        err.statusCode = 400;
        return next(err);
      }
    }

    const house = await House.create({
      landlordId: req.userId,
      name: houseName,
      address: houseAddress,
      type: houseType,
    });

    return res.status(201).json({
      success: true,
      data: house,
    });
  } catch (error) {
    next(error);
  }
};

// The original implementation suffered from an N+1 query problem. After retrieving the list of houses,
// the application executed two additional database queries for each house to calculate room and tenant
// counts. As the number of houses increased, the number of database operations grew linearly, leading to
// unnecessary latency and database load. The implementation was optimized by using MongoDB aggregation
// pipelines to retrieve room and tenant counts for all houses in bulk. This reduced the number of database
// queries from 1 + (2 × number of houses) to a constant three queries, significantly improving scalability
// and response times. Additionally, .lean() was used to avoid the overhead of creating Mongoose document
// instances when only plain objects were required.

// ====== GET HOUSE ========
module.exports.getHouse = async (req, res, next) => {
  try {
    const landlordId = req.userId;

    const houses = await House.find({ landlordId }).lean();

    const houseIds = houses.map((house) => house._id);

    const [roomCounts, tenantCounts] = await Promise.all([
      Room.aggregate([
        { $match: { houseId: { $in: houseIds } } },
        { $group: { _id: "$houseId", count: { $sum: 1 } } },
      ]),
      Tenant.aggregate([
        { $match: { houseId: { $in: houseIds }, status: { $ne: "moved-out" } } },
        { $group: { _id: "$houseId", count: { $sum: 1 } } },
      ]),
    ]);

    const roomCountMap = new Map(
      roomCounts.map((item) => [item._id.toString(), item.count]),
    );

    const tenantCountMap = new Map(
      tenantCounts.map((item) => [item._id.toString(), item.count]),
    );

    const housesWithCounts = houses.map((house) => ({
      ...house,
      rooms: roomCountMap.get(house._id.toString()) || 0,
      tenantCount: tenantCountMap.get(house._id.toString()) || 0,
    }));

    return res.status(200).json({
      success: true,
      data: housesWithCounts,
    });
  } catch (error) {
    next(error);
  }
};

//secure
// 1. Gathers nested tenant identities mapped structurally inside the parent house bounds.
// 2. Archives current tenancies while preserving payment and rent history.
// 3. Removes room definitions and property photo files.
module.exports.deleteHouse = async (req, res, next) => {
  try {
    const { id: houseId } = req.params;
    const landlordId = req.userId;

    if (!mongoose.Types.ObjectId.isValid(houseId)) {
      const err = new Error("Invalid house ID");
      err.statusCode = 400;
      return next(err);
    }

    const house = await House.findOne({
      _id: houseId,
      landlordId,
    });

    if (!house) {
      const err = new Error("House not found or unauthorized");
      err.statusCode = 404;
      return next(err);
    }

    let roomDocuments = [];
    await mongoose.connection.transaction(async () => {
      if (await Payment.exists({ houseId: house._id, status: "pending" })) {
        throw httpError(409, "Cancel open checkouts before deleting this property");
      }
      roomDocuments = (await Room.find({ houseId: house._id }).select("+documents")).flatMap(room => room.documents);
      await House.findOneAndDelete({ _id: house._id, landlordId });
    });
    await require("../utils/roomDocuments").removeFiles(roomDocuments);

    if (house.images && house.images.length > 0) {
      house.images.forEach((imagePath) => {
        const fileName = path.basename(imagePath);
        const filePath = path.join(process.env.UPLOAD_DIR || path.join(__dirname, "..", "uploads"), fileName);

        fs.unlink(filePath, (err) => {
          if (err)
            console.error(
              `Failed to delete asset image file during cascade: ${filePath}`,
              err,
            );
        });
      });
    }


    return res.status(200).json({
      success: true,
      message:
        "Property and rooms deleted; tenant accounts and financial history preserved",
      data: house._id,
    });
  } catch (error) {
    next(error);
  }
};

//secure
// 1. Intercepts singular inline field adjustments dynamically submitted by the React component.
// 2. Maps the specific state keys ("name", "address", "type") directly onto corresponding schema paths.
// 3. Implements runValidators to protect the integrity of the updated database field strings.
module.exports.updateHouse = async (req, res, next) => {
  try {
    const landlordId = req.userId;
    const { id: houseId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(houseId)) {
      const err = new Error("Invalid house ID");
      err.statusCode = 400;
      return next(err);
    }

    const updateFields = {};
    for (const key of ["name", "address", "type"]) {
      if (req.body[key] !== undefined && typeof req.body[key] !== "string") throw httpError(400, "Property fields must be text");
    }

    // Explicitly checks the incoming body for the exact keys sent by your frontend
    if (req.body.name !== undefined) updateFields.name = req.body.name;
    if (req.body.address !== undefined) updateFields.address = req.body.address;
    if (req.body.type !== undefined) updateFields.type = req.body.type;

    if (Object.keys(updateFields).length === 0) {
      const err = new Error("No valid fields provided for update");
      err.statusCode = 400;
      return next(err);
    }

    let house;
    await mongoose.connection.transaction(async () => {
      house = await House.findOneAndUpdate({ _id: houseId, landlordId }, { $inc: { __v: 1 } }, { returnDocument: "after" });
      if (!house) throw httpError(404, "Property not found");
      if (updateFields.type === "house" && await Room.countDocuments({ houseId }) > 1) throw httpError(409, "Remove extra rooms before changing this property to a house");
      Object.assign(house, updateFields);
      await house.save();
    });

    return res.status(200).json({
      success: true,
      data: house,
    });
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

    // Validate houseId
    if (!mongoose.Types.ObjectId.isValid(houseId)) {
      const err = new Error("INVALID HOUSE ID");
      err.statusCode = 400;
      return next(err);
    }

    // Validate inputs
    if (typeof roomNumber !== "string" || !roomNumber.trim() || roomRent === undefined || roomRent === "") {
      const err = new Error("ROOM NUMBER AND RENT ARE REQUIRED");
      err.statusCode = 400;
      return next(err);
    }

    if (isNaN(roomRent) || !Number.isFinite(Number(roomRent)) || Number(roomRent) < 0) {
      const err = new Error("ROOM RENT MUST BE A NONNEGATIVE NUMBER");
      err.statusCode = 400;
      return next(err);
    }

    // Ownership check
    const houseExists = await House.exists({
      _id: houseId,
      landlordId: req.userId,
    });

    if (!houseExists) {
      const err = new Error("HOUSE NOT FOUND OR UNAUTHORIZED");
      err.statusCode = 403;
      return next(err);
    }

    let newRoom;
    await mongoose.connection.transaction(async () => {
      const house = await House.findOneAndUpdate(
        { _id: houseId, landlordId: req.userId }, { $inc: { __v: 1 } }, { returnDocument: "after" },
      );
      if (!house) throw httpError(404, "Property not found");
      if (house.type === "house" && await Room.exists({ houseId })) {
        throw httpError(409, "A house can have only one room; choose Apartment for multiple rooms");
      }
      newRoom = await Room.create({ houseId, roomNumber: roomNumber.trim().toUpperCase(),
        roomRent: Number(roomRent), roomNotes });
    });

    return res.status(201).json({
      success: true,
      data: newRoom,
    });
  } catch (error) {
    if (error.code === 11000) {
      error.statusCode = 409;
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
        message: "Incorrect houseId",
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

    // Validate ownership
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

    let deletedRoom;
    await mongoose.connection.transaction(async () => {
      if (await Payment.exists({ roomId, status: "pending" })) throw httpError(409, "Cancel open checkouts before deleting this room");
      deletedRoom = await Room.findOneAndDelete({ _id: roomId, houseId: house._id }).select("+documents");
    });
    await require("../utils/roomDocuments").removeFiles(deletedRoom?.documents);

    return res.status(200).json({
      success: true,
      message: "ROOM DELETED SUCCESSFULLY",
    });
  } catch (error) {
    next(error);
  }
};

//secure
// 1. Aligns the data key parsing dynamically with keys emitted by RoomDetailsCard ("roomNumber", "roomRent", "roomNotes").
// 2. Halts update executions if roomRent calculations drop below zero.
// 3. Evaluates contextual sibling documents to block overlapping room numbers within a single house.
module.exports.updateRoom = async (req, res, next) => {
  const { roomId } = req.params;
  const { roomNumber, roomRent, roomNotes } = req.body;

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

    const updateFields = {};

    // Validate and intercept negative rent balances
    if (roomRent !== undefined) {
      if (roomRent === "" || !Number.isFinite(Number(roomRent)) || Number(roomRent) < 0) {
        return res.status(400).json({
          success: false,
          message: "Room rent price cannot be negative.",
        });
      }
      updateFields.roomRent = Number(roomRent);
    }

    // Isolate scope checks for roomNumber updates inside the parent property boundary
    if (roomNumber !== undefined) {
      if (typeof roomNumber !== "string" || !roomNumber.trim()) throw httpError(400, "Enter a room number");
      const duplicateRoom = await Room.findOne({
        houseId: room.houseId,
        roomNumber: roomNumber.trim().toUpperCase(),
        _id: { $ne: roomId }, // Bypasses self-reference checks to allow updating notes/rent seamlessly
      });

      if (duplicateRoom) {
        return res.status(400).json({
          success: false,
          message: `Room number ${roomNumber} already exists in this property.`,
        });
      }
      updateFields.roomNumber = roomNumber.trim().toUpperCase();
    }

    if (roomNotes !== undefined) updateFields.roomNotes = roomNotes;

    if (Object.keys(updateFields).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    const updatedRoom = await Room.findByIdAndUpdate(
      roomId,
      { $set: updateFields },
      { returnDocument: "after", runValidators: true },
    );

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
      // Cleanup uploaded files if user lacks permissions
      if (req.files) {
        req.files.forEach((file) => fs.unlink(file.path, () => {}));
      }
      return res.status(403).json({ success: false, message: "Not allowed" });
    }

    // Fix: Check limits BEFORE saving paths. If exceeded, delete files to prevent local disk storage leaks.
    if (house.images.length + (req.files?.length || 0) > 3) {
      req.files.forEach((file) => {
        fs.unlink(file.path, (err) => {
          if (err) console.error("Failed to delete orphaned file:", err);
        });
      });

      return res.status(400).json({
        success: false,
        message: "Maximum 3 images allowed",
      });
    }

    if (!req.files?.length) throw httpError(400, "Select at least one image");
    for (const file of req.files) {
      const handle = await fs.promises.open(file.path, "r");
      const signature = Buffer.alloc(12);
      try { await handle.read(signature, 0, 12, 0); } finally { await handle.close(); }
      const valid = file.mimetype === "image/png" ? signature.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
        : file.mimetype === "image/jpeg" ? signature[0] === 255 && signature[1] === 216 && signature[2] === 255
        : signature.subarray(0,4).toString() === "RIFF" && signature.subarray(8,12).toString() === "WEBP";
      if (!valid) throw httpError(400, "The uploaded file is not a supported image");
    }
    const imagePaths = req.files.map((file) => `/uploads/${file.filename}`);
    const updated = await House.findOneAndUpdate({ _id: houseId, landlordId: req.userId,
      $expr: { $lte: [{ $size: "$images" }, 3 - imagePaths.length] } },
      { $push: { images: { $each: imagePaths } } }, { returnDocument: "after" });
    if (!updated) throw httpError(409, "The gallery changed. Upload up to 3 images total.");

    res.status(200).json({
      success: true,
      message: "Images uploaded successfully",
      data: updated.images,
    });
  } catch (error) {
    for (const file of req.files || []) fs.unlink(file.path, () => {});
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
      return res.status(403).json({ success: false, message: "Not allowed" });
    }

    if (typeof imagePath !== "string" || !house.images.includes(imagePath)) throw httpError(404, "Image not found");
    const updated = await House.findOneAndUpdate({_id:houseId,landlordId:req.userId,images:imagePath},{$pull:{images:imagePath}},{returnDocument:"after"});
    if (!updated) throw httpError(404, "Image not found");

    const fileName = path.basename(imagePath);
    const filePath = path.join(process.env.UPLOAD_DIR || path.join(__dirname, "..", "uploads"), fileName);

    // Optimized: Use non-blocking async fs.unlink instead of fs.unlinkSync
    fs.unlink(filePath, (err) => {
      if (err) console.error(`File deletion failed for ${filePath}:`, err);
    });

    res.status(200).json({
      success: true,
      message: "Image deleted",
      data: updated.images,
    });
  } catch (error) {
    next(error);
  }
};
