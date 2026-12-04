const Tenant = require("../model/tenant");
const Room = require("../model/room");
const House = require("../model/house");
const mongoose = require("mongoose");
const { randomBytes } = require("node:crypto");
const { httpError } = require("../utils/errors");
const { generate } = require("../utils/rentSchedule");
const owned = async (req) => {
  const tenant = await Tenant.findOne({ _id: req.params.tenantId, landlordId: req.userId, status: { $ne: "moved-out" } });
  if (!tenant) throw httpError(404, "Tenant not found");
  return tenant;
};
module.exports.createTenant = async (req, res, next) => {
  try {
    const { firstName, lastName, email, phone, dob, moveInDate, houseId, _id: roomId } = req.body;
    if ([firstName,lastName,email,phone,dob,moveInDate].some(v => typeof v !== "string" || !v.trim())) {
      throw httpError(400, "Complete all tenant details");
    }
    if (!houseId || !roomId) throw httpError(400, "A property and room are required");
    if (!Number.isFinite(Date.parse(dob)) || new Date(dob) > new Date() ||
        !Number.isFinite(Date.parse(moveInDate)) || new Date(moveInDate) < new Date(dob)) {
      throw httpError(400, "Enter valid birth and move-in dates");
    }
    let tenant;
    await mongoose.connection.transaction(async () => {
      if (!await House.exists({ _id: houseId, landlordId: req.userId })) throw httpError(404, "Property not found");
      const room = await Room.findOne({ _id: roomId, houseId });
      if (!room) throw httpError(404, "Room not found");
      if (room.tenantId || room.roomStatus === "occupied" || await Tenant.exists({ roomId, status: { $ne: "moved-out" } })) {
        throw httpError(409, "This room already has a tenant");
      }
      tenant = await Tenant.create({
        firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim().toLowerCase(),
        phoneNumber: phone.trim(), dob, moveInDate, houseId, roomId, landlordId: req.userId,
        inviteToken: randomBytes(8).toString("hex").toUpperCase(),
      });
      const claimed = await Room.updateOne({ _id: roomId, tenantId: null, roomStatus: "vacant" },
        { $set: { tenantId: tenant._id, roomStatus: "occupied" } });
      if (!claimed.modifiedCount) throw httpError(409, "This room already has a tenant");
      await generate(tenant, room);
    });
    res.status(201).json({ success: true, data: tenant });
  } catch (error) { next(error); }
};
module.exports.deleteTenant = async (req, res, next) => {
  try {
    await mongoose.connection.transaction(async () => {
      const tenant = await owned(req);
      if (await require("../model/payment").exists({ tenantId: req.params.tenantId, status: "pending" })) {
        throw httpError(409, "Cancel the tenant's open checkout before moving them out");
      }
      await require("../utils/archiveTenant")(tenant);
    });
    res.json({ success: true, message: "Tenant moved out and room is now vacant" });
  } catch (error) { next(error); }
};
module.exports.getTenantById = async (req, res, next) => {
  try { res.json({ success: true, data: await owned(req) }); } catch(error) { next(error); }
};
module.exports.getTenantsByHouseId = async (req,res,next) => {
  try {
    if (!await House.exists({ _id: req.params.houseId, landlordId: req.userId })) throw httpError(404,"Property not found");
    const data = await Tenant.find({ houseId:req.params.houseId, landlordId:req.userId, status:{$ne:"moved-out"} }).populate("roomId","roomNumber roomRent");
    res.json({success:true,data});
  } catch(error) { next(error); }
};
module.exports.getAllTenants = async (req,res,next) => {
  try {
    const data = await Tenant.find({landlordId:req.userId,status:{$ne:"moved-out"}}).populate("roomId","roomNumber roomRent").populate("houseId","name address");
    res.json({success:true,data});
  } catch(error) { next(error); }
};
module.exports.addLivingWith = async (req,res,next) => {
  try {
    const { member } = req.body;
    if (typeof member !== "string" || !member.trim() || member.length > 100) throw httpError(400,"Enter a member name (up to 100 characters)");
    const tenant = await owned(req);
    if (tenant.livingWith.some(v => v.toLowerCase() === member.trim().toLowerCase())) throw httpError(409,"Member is already added");
    tenant.livingWith.push(member.trim());
    await tenant.save();
    res.json({success:true,data:tenant.livingWith});
  } catch(error) { next(error); }
};
module.exports.removeLivingWith = async (req,res,next) => {
  try {
    const tenant = await owned(req);
    tenant.livingWith = tenant.livingWith.filter(v => v !== req.params.member);
    await tenant.save();
    res.json({success:true,data:tenant.livingWith});
  } catch(error) { next(error); }
};
