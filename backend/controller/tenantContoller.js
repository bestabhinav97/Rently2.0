const Tenant = require("../model/tenant.js");
const Room = require("../model/room.js");
const House = require("../model/house.js");
const Mongoose = require("mongoose");

module.exports.createTenant = async (req, res, next) => {
  const userId = req.userId;
  // Destructure variables (renaming _id to roomId for readability)
  const {
    firstName,
    lastName,
    email,
    phone,
    dob,
    houseId,
    _id: roomId,
    moveInDate,
  } = req.body;

  // 1. Basic input validation check
  if (!roomId || !houseId) {
    return res.status(400).json({
      success: false,
      message: "Missing required room or house identifiers.",
    });
  }

  try {
    // 2. Create the tenant attached to the landlord's userId
    const newTenant = await Tenant.create({
      firstName,
      lastName,
      email,
      dob,
      phoneNumber: phone,
      moveInDate,
      houseId: new Mongoose.Types.ObjectId(houseId),
      roomId: new Mongoose.Types.ObjectId(roomId),
      userId: new Mongoose.Types.ObjectId(userId),
    });

    // 3. Update the room status (Make sure landlord owns this room too if possible)
    const updatedRoom = await Room.findOneAndUpdate(
      { _id: roomId },
      {
        tenantId: newTenant._id,
        roomStatus: "occupied",
      },
      { new: true },
    );

    return res.status(201).json({ success: true, data: newTenant });
  } catch (error) {
    next(error);
  }
};

module.exports.deleteTenant = async (req, res, next) => {
  const { tenantId } = req.params;
  const userId = req.userId; // Extracted from your auth middleware

  // Prevent Mongoose casting errors from breaking the app
  // Note: Changed 'Mongoose' to lowercase 'mongo' or 'mongoose' depending on your file's import
  const mongoose = require("mongoose");
  if (!mongoose.Types.ObjectId.isValid(tenantId)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid Tenant ID format." });
  }

  try {
    // SECURITY FIX: Only delete if the tenant's userId matches the logged-in user's ID
    // Using findOneAndDelete perfectly fires off our Tenant pre-hook!
    const deletedTenant = await Tenant.findOneAndDelete({
      _id: tenantId,
      userId: userId,
    });

    if (!deletedTenant) {
      return res.status(404).json({
        success: false,
        message:
          "Tenant not found or you do not have permission to delete them.",
      });
    }

    // NOTE: The room state fix and rent payment deletions are now handled
    // completely automatically by the Tenant pre-hook model middleware!

    return res.status(200).json({
      success: true,
      message: "Tenant removed, room is now vacant, and rent records cleared.",
    });
  } catch (error) {
    next(error); // Forward to global Express error middleware
  }
};

module.exports.getTenantById = async (req, res) => {
  const { tenantId } = req.params;

  try {
    const tenant = await Tenant.findById(tenantId);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        data: "Tenant not found",
      });
    }

    res.status(200).json({
      success: true,
      data: tenant,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      data: "Server error",
    });
  }
};

module.exports.getTenantsByHouseId = async (req, res) => {
  const { houseId } = req.params;

  try {
    const tenants = await Tenant.find({
      houseId: new Mongoose.Types.ObjectId(houseId),
    }).populate("roomId", "roomNumber roomRent");

    res.status(200).json({
      success: true,
      data: tenants,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      data: "Server error",
    });
  }
};

module.exports.addLivingWith = async (req, res) => {
  const { tenantId } = req.params;
  const { member } = req.body;

  if (!member || !member.trim()) {
    return res.status(400).json({
      success: false,
      data: "Member name is required",
    });
  }

  try {
    const tenant = await Tenant.findById(tenantId);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        data: "Tenant not found",
      });
    }

    tenant.livingWith.push(member.trim());
    await tenant.save();

    res.status(200).json({
      success: true,
      data: tenant.livingWith,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      data: "Server error",
    });
  }
};

module.exports.removeLivingWith = async (req, res) => {
  const { tenantId, member } = req.params;

  try {
    const tenant = await Tenant.findById(tenantId);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        data: "Tenant not found",
      });
    }

    tenant.livingWith = tenant.livingWith.filter((m) => m !== member);
    await tenant.save();

    res.status(200).json({
      success: true,
      data: tenant.livingWith,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      data: "Server error",
    });
  }
};

module.exports.getAllTenants = async (req, res) => {
  const userId = req.userId;

  try {
    const tenants = await Tenant.find({
      userId: new Mongoose.Types.ObjectId(userId),
    })
      .populate("houseId", "name address")
      .populate("roomId", "roomNumber roomRent");

    res.status(200).json({
      success: true,
      data: tenants,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      data: "Server error",
    });
  }
};
