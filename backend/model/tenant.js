const mongo = require("mongoose");

const tenantSchema = new mongo.Schema({
  landlordId: {
    type: mongo.Schema.Types.ObjectId,
    ref: "users",
    required: [true, "INVALID LANDLORD ID"],
  },

  tenantUserId: {
    type: mongo.Schema.Types.ObjectId,
    ref: "users",
    default: null,
  },

  houseId: {
    type: mongo.Schema.Types.ObjectId,
    ref: "house",
    required: [true, "INVALID HOUSE ID"],
  },

  roomId: {
    type: mongo.Schema.Types.ObjectId,
    ref: "Room",
    required: [true, "INVALID ROOM ID"],
  },

  firstName: {
    type: String,
    required: [true, "FIRST NAME IS REQUIRED"],
    lowercase: true,
  },
  lastName: {
    type: String,
    required: [true, "LAST NAME REQUIRED"],
    lowercase: true,
  },
  email: {
    type: String,
    lowercase: true,
    required: [true, "NUMBER IS REQUIRED"],
  },
  phoneNumber: {
    type: Number,
    required: [true, "PHONE NUMBER REQUIRED"],
  },
  dob: {
    type: Date,
    required: [true, "DOB IS REQUIRED"],
  },
  moveInDate: {
    type: Date,
    required: [true, "MOVE IN DATE IS REQUIRED"],
  },
  livingWith: {
    type: [String], // array of names (or you can use ObjectIds, see below)
    default: [], // no value by default
  },
  inviteToken: {
    type: String,
    required: true,
    unique: true,
  },
});

// Pre-hook: This runs AUTOMATICALLY right before a tenant is deleted
tenantSchema.pre(
  "findOneAndDelete",
  { document: false, query: true },
  async function () {
    const query = this.getQuery();
    const tenantId = query._id;

    if (tenantId) {
      const mongoose = require("mongoose");

      // 1. Delete all rent records for this tenant
      await mongoose.model("RentPayment").deleteMany({ tenantId });

      // 2. Free up the room they were occupying by marking it vacant
      await mongoose.model("Room").updateOne(
        { tenantId: tenantId },
        {
          $set: {
            roomStatus: "vacant",
            tenantId: null,
          },
        },
      );
    }
  },
);

const Tenant = mongo.model("tenant", tenantSchema);

module.exports = Tenant;
