const mongoose = require("mongoose");
const Rent = require("../model/rentPayment");
const Tenant = require("../model/tenant");
const Room = require("../model/room");
const House = require("../model/house");
const Payment = require("../model/payment");
const { httpError } = require("../utils/errors");
const { generate, serializeRent, effectiveStatus } = require("../utils/rentSchedule");
const ownedTenant = async (req, id) => {
  const tenant = await Tenant.findOne({_id:id,landlordId:req.userId,status:{$ne:"moved-out"}});
  if (!tenant) throw httpError(404,"Tenant not found");
  return tenant;
};
const ownedRent = async(req) => {
  const rent = await Rent.findById(req.params.rentPaymentId).populate("tenantId");
  if (!rent || !rent.tenantId || rent.tenantId.status === "moved-out" || String(rent.tenantId.landlordId) !== String(req.userId)) {
    throw httpError(404,"Rent record not found");
  }
  return rent;
};
module.exports.generateRentRecords = async(req,res,next) => {
  try {
    const tenant=await ownedTenant(req,req.body.tenantId);
    const room=await Room.findById(tenant.roomId);
    if(!room) throw httpError(404,"Room not found");
    const count=await generate(tenant,room);
    res.json({success:true,message:count ? "Generated " + count + " rent records" : "Rent schedule is already up to date",data:count});
  } catch(error){next(error);}
};
module.exports.getTenantRentRecords=async(req,res,next)=>{
  try {
    await ownedTenant(req,req.params.tenantId);
    const data=await Rent.find({tenantId:req.params.tenantId}).sort({year:1,month:1});
    res.json({success:true,data:data.map(serializeRent)});
  } catch(error){next(error);}
};
module.exports.updateRentPaymentStatus=async(req,res,next)=>{
  try {
    let updated;
    await mongoose.connection.transaction(async () => {
    const rent=await ownedRent(req);
    await Rent.updateOne({_id:rent._id},{$inc:{__v:1}});
    const {status,amountPaid,paidDate,notes}=req.body;
    if(!["paid","pending","partial","overdue"].includes(status)) throw httpError(400,"Invalid rent status");
    if(typeof amountPaid!=="number" || !Number.isFinite(amountPaid) || amountPaid<0 || amountPaid>rent.rentAmount || Math.abs(amountPaid*100-Math.round(amountPaid*100))>0.00001) {
      throw httpError(400,"Amount paid must be between zero and the bill amount");
    }
    if ((status==="paid" && amountPaid!==rent.rentAmount) ||
        (status==="partial" && (amountPaid===0 || amountPaid===rent.rentAmount)) ||
        (["pending","overdue"].includes(status) && amountPaid!==0)) {
      throw httpError(400,"Payment amount does not match the selected status");
    }
    if(amountPaid>0 && (!paidDate || !Number.isFinite(Date.parse(paidDate)))) throw httpError(400,"A valid payment date is required");
    if(await Payment.exists({rentPaymentId:rent._id,status:"pending"})) throw httpError(409,"An online checkout is open for this bill; cancel or complete it first");
    if(await Payment.exists({rentPaymentId:rent._id,status:"succeeded",method:{$ne:"manual"}})) throw httpError(409,"Online payments cannot be changed manually");
    rent.amountPaid=amountPaid;
    rent.paidDate=amountPaid>0 ? paidDate : null;
    rent.status=effectiveStatus(rent);
    if(notes!==undefined) {
      if(typeof notes!=="string" || notes.length>2000) throw httpError(400,"Notes must be text under 2000 characters");
      rent.notes=notes;
    }
    await rent.save();
    if (amountPaid > 0) {
      await Payment.findOneAndUpdate({rentPaymentId:rent._id,method:"manual"}, {$set:{
        tenantId:rent.tenantId._id,landlordId:req.userId,houseId:rent.houseId,roomId:rent.roomId,
        amount:amountPaid,amountPaidBefore:0,paidAt:rent.paidDate,status:"succeeded",currency:"inr",method:"manual",
      }}, {upsert:true,runValidators:true});
    } else await Payment.deleteOne({rentPaymentId:rent._id,method:"manual"});
    updated=serializeRent(rent);
    });
    res.json({success:true,data:updated});
  } catch(error){next(error);}
};
module.exports.sendReminder=async(req,res,next)=>{
  try {
    const rent=await ownedRent(req);
    const {method}=req.body;
    if(!["email","phone"].includes(method)) throw httpError(400,"Choose email or phone");
    if(rent.amountPaid>=rent.rentAmount) throw httpError(400,"This rent is already paid");
    const period=new Date(Date.UTC(rent.year,rent.month-1,1)).toLocaleString("en-IN",{month:"long",year:"numeric",timeZone:"UTC"});
    const amount=new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"}).format(rent.rentAmount-rent.amountPaid);
    const message="Dear " + rent.tenantId.firstName + ", your rent balance of " + amount + " for " + period + " is due. Please log in to your Rently portal to pay.";
    const to=method==="email" ? rent.tenantId.email : rent.tenantId.phoneNumber;
    const url=method==="email" ? "mailto:"+encodeURIComponent(to)+"?subject="+encodeURIComponent("Rent reminder: "+period)+"&body="+encodeURIComponent(message)
      : "sms:"+encodeURIComponent(to)+"?body="+encodeURIComponent(message);
    res.json({success:true,data:{url,message},message:"Reminder draft ready to send"});
  } catch(error){next(error);}
};
module.exports.getAllRentRecords=async(req,res,next)=>{
  try {
    const tenants=await Tenant.find({landlordId:req.userId,status:{$ne:"moved-out"}}).select("_id");
    const records=await Rent.find({tenantId:{$in:tenants.map(t=>t._id)}})
      .populate("tenantId","firstName lastName").populate("roomId","roomNumber").populate("houseId","name");
    res.json({success:true,data:records.map(serializeRent)});
  } catch(error){next(error);}
};
module.exports.getRentStatistics=async(req,res,next)=>{
  try {
    const {tenantId,houseId}=req.params;
    const tenantFilter={landlordId:req.userId,status:{$ne:"moved-out"}};
    if(tenantId) { await ownedTenant(req,tenantId); tenantFilter._id=tenantId; }
    if(houseId) {
      if(!await House.exists({_id:houseId,landlordId:req.userId})) throw httpError(404,"Property not found");
      tenantFilter.houseId=houseId;
    }
    const tenants=await Tenant.find(tenantFilter).select("_id");
    const records=(await Rent.find({tenantId:{$in:tenants.map(t=>t._id)}})).map(serializeRent);
    const statistics={
      totalRent:records.reduce((s,r)=>s+r.rentAmount,0), totalPaid:records.reduce((s,r)=>s+r.amountPaid,0),
      totalPending:records.reduce((s,r)=>s+Math.max(0,r.rentAmount-r.amountPaid),0),
      paidCount:records.filter(r=>r.status==="paid").length, pendingCount:records.filter(r=>r.status==="pending").length,
      partialCount:records.filter(r=>r.status==="partial").length, overdueCount:records.filter(r=>r.status==="overdue").length,
    };
    res.json({success:true,data:{statistics,records}});
  } catch(error){next(error);}
};
