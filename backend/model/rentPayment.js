const mongoose = require("mongoose");

const rentPaymentSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tenant",
      required: [true, "TENANT ID IS REQUIRED"],
    },

    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: [true, "ROOM ID IS REQUIRED"],
    },

    houseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "house",
      required: [true, "HOUSE ID IS REQUIRED"],
    },

    month: {
      type: Number,
      required: [true, "MONTH IS REQUIRED"],
      min: [1, "MONTH MUST BE BETWEEN 1-12"],
      max: [12, "MONTH MUST BE BETWEEN 1-12"],
    },

    year: {
      type: Number,
      required: [true, "YEAR IS REQUIRED"],
    },

    rentAmount: {
      type: Number,
      required: [true, "RENT AMOUNT IS REQUIRED"],
      min: [0, "RENT AMOUNT CANNOT BE NEGATIVE"],
    },

    dueDate: {
      type: Date,
      required: [true, "DUE DATE IS REQUIRED"],
    },

    paidDate: {
      type: Date,
      default: null,
    },

    amountPaid: {
      type: Number,
      default: 0,
      min: [0, "AMOUNT PAID CANNOT BE NEGATIVE"],
    },

    status: {
      type: String,
      enum: ["pending", "partial", "paid", "overdue"],
      default: "pending",
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

// Index for efficient querying by tenant, month, year
rentPaymentSchema.index({ tenantId: 1, year: 1, month: 1 }, { unique: true });
rentPaymentSchema.index({ houseId: 1, year: 1, month: 1 });
rentPaymentSchema.index({ status: 1 });

const RentPayment = mongoose.model("RentPayment", rentPaymentSchema);

module.exports = RentPayment;
