const Tenant = require("../model/tenant.js");
const Room = require("../model/room.js");
const House = require("../model/house.js");
const Mongoose = require("mongoose");

module.exports.getTenantResidentInfo = async (req, res, next) => {
  try {
    const userId = req.userId;

    const tenantRecord = await Tenant.findOne({
      tenantUserId: userId,
    })
      .populate("roomId")
      .populate("houseId");

    if (!tenantRecord) {
      return res.status(404).json({
        success: false,
        message: "Tenant record not found",
      });
    }

    return res.status(200).json({
      success: true,
      tenant: tenantRecord,
      room: tenantRecord.roomId,
      house: tenantRecord.houseId,
    });
  } catch (error) {
    next(error);
  }
};
