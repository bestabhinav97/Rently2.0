const { default: mongoose } = require("mongoose");
const mongo = require("mongoose");

let houseModal = new mongoose.Schema({
  landlordId: {
    type: mongo.Schema.Types.ObjectId,
    ref: "user",
    required: true,
  },

  name: {
    type: String,
    required: [true, "Name is required"],
  },

  address: {
    type: String,
    required: [true, "Address Is required"],
  },

  type: {
    type: String,
    required: [true, "Type is requried"],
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
    const query = this.getQuery();
    const houseId = query._id;

    if (houseId) {
      const mongoose = require("mongoose");

      // 2. Clear out all related data across other collections
      await mongoose.model("Room").deleteMany({ houseId });
      await mongoose.model("tenant").deleteMany({ houseId });
      await mongoose.model("RentPayment").deleteMany({ houseId });
    }
  },
);

const house = mongo.model("house", houseModal);

module.exports = house;
