const mongoose = require("mongoose");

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
      ref: "Tenant",
      default: null,
    },
  },

  {
    timestamps: true,
  },
);

// 🔐 Prevent duplicate rooms per house
roomSchema.index({ houseId: 1, roomNumber: 1 }, { unique: true });

// Pre-hook: This runs AUTOMATICALLY right before a room is deleted
roomSchema.pre(
  "findOneAndDelete",
  { document: false, query: true },
  async function () {
    const query = this.getQuery();
    const roomId = query._id;

    if (roomId) {
      const mongoose = require("mongoose");

      // 1. Clear out all rent records linked to this room
      await mongoose.model("RentPayment").deleteMany({ roomId });

      // 2. Clear out any tenants living in this room
      // Note: We use findOneAndDelete for each tenant so THEIR pre-hooks trigger too!
      const tenants = await mongoose.model("tenant").find({ roomId });
      for (const tenant of tenants) {
        await mongoose.model("tenant").findByIdAndDelete(tenant._id);
      }
    }
  },
);

const Room = mongoose.model("Room", roomSchema);

module.exports = Room;
