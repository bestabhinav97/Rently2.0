const Tenant = require("../model/tenant");
const Room = require("../model/room");
const House = require("../model/house");
const Payment = require("../model/payment");
const Rent = require("../model/rentPayment");
const { httpError } = require("./errors");
module.exports = async tenant => {
  if (tenant.status === "moved-out") return;
  if (await Payment.exists({tenantId:tenant._id,status:"pending"})) throw httpError(409,"Complete or cancel the tenant's open checkout before move-out");
  const room=await Room.findById(tenant.roomId), house=await House.findById(tenant.houseId);
  const snapshot={houseName:house?.name || "Previous property",houseAddress:house?.address || "",roomNumber:room?.roomNumber || "",tenantName:tenant.firstName+" "+tenant.lastName};
  // Preserve receipt descriptions even after the property or room is removed.
  await Payment.updateMany({tenantId:tenant._id},{$set:{snapshot}});
  await Rent.updateMany({tenantId:tenant._id},{$inc:{__v:1}});
  await Tenant.updateOne({_id:tenant._id},{$set:{status:"moved-out",movedOutAt:new Date(),residenceSnapshot:snapshot}});
  await Room.updateOne({_id:tenant.roomId,tenantId:tenant._id},{$set:{tenantId:null,roomStatus:"vacant"}});
};
