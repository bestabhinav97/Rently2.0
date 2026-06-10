const Tenant = require("../model/tenant.js");
const Room = require("../model/room.js");
const House = require("../model/house.js");
const Mongoose = require("mongoose");
const Crypto = require("crypto");

const generateInviteCode = () => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";

  for (let i = 0; i < 6; i++) {
    const index = Crypto.randomInt(0, chars.length);
    code += chars[index];
  }

  return code;
};
module.exports.createTenant = async (req, res, next) => {
  const landlordId = req.userId;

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

  if (!roomId || !houseId) {
    return res.status(400).json({
      success: false,
      message: "Missing required room or house identifiers.",
    });
  }

  try {
    // ✅ generate unique invite token
    let token;
    let exists;

    do {
      token = generateInviteCode();
      exists = await Tenant.findOne({ inviteToken: token });
    } while (exists);

    // ✅ create tenant
    const newTenant = await Tenant.create({
      firstName,
      lastName,
      email,
      dob,
      phoneNumber: phone,
      moveInDate,
      houseId: new Mongoose.Types.ObjectId(houseId),
      roomId: new Mongoose.Types.ObjectId(roomId),
      landlordId: new Mongoose.Types.ObjectId(landlordId),
      inviteToken: token,
    });

    // ✅ update room
    const room = await Room.findByIdAndUpdate(
      roomId,
      {
        tenantId: newTenant._id,
        roomStatus: "occupied",
      },
      { new: true },
    );

    return res.status(201).json({
      success: true,
      data: newTenant,
    });
  } catch (error) {
    next(error);
  }
};

module.exports.deleteTenant = async (req, res, next) => {
  const { tenantId } = req.params;
  const landlordId = req.userId;

  const mongoose = require("mongoose");

  if (!mongoose.Types.ObjectId.isValid(tenantId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid Tenant ID format.",
    });
  }

  try {
    const deletedTenant = await Tenant.findOneAndDelete({
      _id: tenantId,
      landlordId: landlordId,
    });

    if (!deletedTenant) {
      return res.status(404).json({
        success: false,
        message:
          "Tenant not found or you do not have permission to delete them.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Tenant removed, room is now vacant, and rent records cleared.",
    });
  } catch (error) {
    next(error);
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
  const landlordId = req.userId;

  try {
    const tenants = await Tenant.find({
      landlordId: new Mongoose.Types.ObjectId(landlordId),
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
