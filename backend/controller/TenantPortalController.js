const Tenant = require("../model/tenant.js");
const Room = require("../model/room.js");
const House = require("../model/house.js");
const { serializeRent } = require("../utils/rentSchedule");
const Rent = require("../model/rentPayment.js");
const User = require("../model/user.js");

module.exports.getTenantResidentInfo = async (req, res, next) => {
  try {
    const userId = req.userId;

    const tenantRecord = await Tenant.findOne({
      tenantUserId: userId, status: { $ne: "moved-out" },
    })
      .populate("roomId")
      .populate("houseId");

    if (!tenantRecord) {
      const previous = await Tenant.findOne({tenantUserId:userId,status:"moved-out"}).sort({movedOutAt:-1});
      return res.json({success:true,movedOut:!!previous,tenant:previous,house:null,room:null,rents:[]});
    }
    if (!tenantRecord.roomId || !tenantRecord.houseId) {
      return res.status(404).json({
        success: false,
        message: "Tenant record not found",
      });
    }

    const rentRecords = await Rent.find({
      tenantId: tenantRecord._id,
    });

    return res.status(200).json({
      success: true,
      movedOut: false,
      tenant: tenantRecord,
      room: tenantRecord.roomId,
      house: tenantRecord.houseId,
      rents: rentRecords.map(serializeRent),
    });
  } catch (error) {
    next(error);
  }
};

module.exports.claimInvite = async (req,res,next) => {
  try {
    const { inviteCode } = req.body;
    const mongoose = require("mongoose"), { httpError } = require("../utils/errors");
    if (typeof inviteCode !== "string" || !inviteCode.trim()) throw httpError(400,"Enter your landlord's invite code");
    await mongoose.connection.transaction(async () => {
      if (await Tenant.exists({tenantUserId:req.userId,status:{$ne:"moved-out"}})) throw httpError(409,"You already have an active tenancy");
      const record = await Tenant.findOneAndUpdate({inviteToken:inviteCode.trim().toUpperCase(),email:req.user.email,tenantUserId:null,status:{$ne:"moved-out"}},{$set:{tenantUserId:req.userId}},{returnDocument:"after"});
      if (!record || await User.exists({ _id: record.landlordId, isDemo: true })) {
        throw httpError(400,"Invalid or used invitation. Use the email address your landlord invited.");
      }
    });
    res.json({success:true,message:"Your tenancy is now linked"});
  } catch(error) { next(error); }
};
