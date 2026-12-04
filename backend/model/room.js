const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 180 },
  storageKey: { type: String, required: true },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true, min: 1 },
  uploadedAt: { type: Date, default: Date.now },
});

const roomSchema = new mongoose.Schema(
  {
    houseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "house",
      required: [true, "HOUSE ID IS REQUIRED"],
    },

    roomNumber: {
      type: String,
      required: [true, "ROOM NUMBER CANNOT BE EMPTY"],
      trim: true,
      uppercase: true,
    },

    roomRent: {
      type: Number,
      required: [true, "RENT CANNOT BE EMPTY"],
      min: [0, "RENT CANNOT BE NEGATIVE"],
      validate: { validator: value => Math.abs(value * 100 - Math.round(value * 100)) < 0.00001 && value <= 10000000, message: "Rent must have at most two decimal places and be at most 10000000" },
    },

    roomNotes: {
      type: String,
      trim: true,
    },
    roomStatus: {
      type: String,
      required: false,
      enum: ["vacant", "occupied"],
      default: "vacant",
    },
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tenant",
      default: null,
    },
    documents: { type: [documentSchema], default: [], select: false },
  },

  {
    timestamps: true,
  },
);

// Prevent duplicate rooms per property.
roomSchema.index({ houseId: 1, roomNumber: 1 }, { unique: true });

// Pre-hook: This runs AUTOMATICALLY right before a room is deleted
roomSchema.pre(
  "findOneAndDelete",
  { document: false, query: true },
  async function () {
    const existing = await this.model.findOne(this.getFilter());
    const roomId = existing?._id;

    if (roomId) {
      const mongoose = require("mongoose");

      const tenants = await mongoose.model("tenant").find({ roomId, status: { $ne: "moved-out" } });
      for (const tenant of tenants) await require("../utils/archiveTenant")(tenant);
    }
  },
);

const Room = mongoose.model("Room", roomSchema);

module.exports = Room;
