const mongo = require("mongoose");

const houseModal = new mongo.Schema({
  landlordId: {
    type: mongo.Schema.Types.ObjectId,
    ref: "user",
    required: true,
  },

  name: {
    type: String,
    trim: true,
    required: [true, "Name is required"],
  },

  address: {
    type: String,
    trim: true,
    required: [true, "Address Is required"],
  },

  type: {
    type: String,
    enum: ["house", "apartment"],
    required: [true, "Type is required"],
  },

  images: {
    type: [String],
    default: [],
  },
});

// Pre-hook: This runs AUTOMATICALLY right before a house is deleted
houseModal.pre(
  "findOneAndDelete",
  { document: false, query: true },
  async function () {
    // 1. Get the ID of the house being deleted
    const existing = await this.model.findOne(this.getFilter());
    const houseId = existing?._id;

    if (houseId) {
      const mongoose = require("mongoose");

      const tenants = await mongoose.model("tenant").find({ houseId, status: { $ne: "moved-out" } });
      for (const tenant of tenants) await require("../utils/archiveTenant")(tenant);
      await mongoose.model("Room").deleteMany({ houseId });
    }
  },
);

const house = mongo.model("house", houseModal);

module.exports = house;
