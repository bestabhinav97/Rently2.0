const mongo = require("mongoose");

const tenantSchema = new mongo.Schema({
  landlordId: {
    type: mongo.Schema.Types.ObjectId,
    ref: "user",
    required: [true, "INVALID LANDLORD ID"],
  },

  tenantUserId: {
    type: mongo.Schema.Types.ObjectId,
    ref: "user",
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
    trim: true,
  },
  lastName: {
    type: String,
    required: [true, "LAST NAME REQUIRED"],
    trim: true,
  },
  email: {
    type: String,
    lowercase: true,
    trim: true,
    validate: [require("validator").isEmail, "Enter a valid email"],
    required: [true, "EMAIL IS REQUIRED"],
  },
  phoneNumber: {
    type: String,
    trim: true,
    match: [/^\+?\d{7,15}$/, "Enter a valid phone number"],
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

tenantSchema.add({
  status: { type: String, enum: ["active", "moved-out"], default: "active" },
  movedOutAt: { type: Date, default: null },
  residenceSnapshot: { houseName: String, houseAddress: String, roomNumber: String, tenantName: String },
});
tenantSchema.index({tenantUserId:1},{name:"tenant_user_active",unique:true,partialFilterExpression:{tenantUserId:{$type:"objectId"},status:"active"}});

const Tenant = mongo.model("tenant", tenantSchema);

module.exports = Tenant;
