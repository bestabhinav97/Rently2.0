const mongoose = require("mongoose");
const ref = (model) => ({ type: mongoose.Schema.Types.ObjectId, ref: model, required: true });
const schema = new mongoose.Schema({
  landlordId: ref("user"), tenantUserId: ref("user"), tenantId: ref("tenant"),
  houseId: ref("house"), roomId: ref("Room"),
  snapshot: { houseName: String, houseAddress: String, roomNumber: String, tenantName: String },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 4000 },
  category: { type: String, enum: ["plumbing", "electrical", "heating", "appliance", "other"], required: true },
  priority: { type: String, enum: ["low", "normal", "urgent"], default: "normal" },
  status: { type: String, enum: ["open", "in-progress", "resolved"], default: "open" },
  resolvedAt: { type: Date, default: null },
  photos: [{ name: String, storageKey: { type: String, select: false }, mimeType: String, size: Number }],
  updates: [{ kind: String, authorName: String, authorRole: String, body: String, createdAt: { type: Date, default: Date.now } }],
}, { timestamps: true });
schema.index({ landlordId: 1, status: 1, updatedAt: -1 });
schema.index({ tenantUserId: 1, updatedAt: -1 });
module.exports = mongoose.model("MaintenanceRequest", schema);
