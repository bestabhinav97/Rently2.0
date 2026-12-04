const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: "tenant", required: true },
  landlordId: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
  rentPaymentId: { type: mongoose.Schema.Types.ObjectId, ref: "RentPayment", required: true },
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
  houseId: { type: mongoose.Schema.Types.ObjectId, ref: "house", required: true },
  amount: { type: Number, required: true, min: 0 },
  amountPaidBefore: { type: Number, required: true, default: 0 },
  snapshot: { houseName: String, houseAddress: String, roomNumber: String, tenantName: String },
  method: { type: String, enum: ["stripe", "manual"], default: "stripe" },
  currency: { type: String, default: "inr" },
  status: { type: String, enum: ["pending", "succeeded", "failed", "cancelled"], default: "pending" },
  stripeSessionId: String, stripePaymentIntentId: String, stripeChargeId: String,
  checkoutExpiresAt: Date, checkoutName: String, destinationAccount: String,
  paidAt: { type: Date, default: null },
}, { timestamps: true });
schema.index({ rentPaymentId: 1, method: 1 }, { unique: true, partialFilterExpression: { method: "manual" } });
schema.index({ stripeSessionId: 1 }, { unique: true, sparse: true });
schema.index({ landlordId: 1, paidAt: -1, createdAt: -1 });
schema.index({ rentPaymentId: 1 }, { unique: true, partialFilterExpression: { status: "pending" } });
module.exports = mongoose.model("Payment", schema);
