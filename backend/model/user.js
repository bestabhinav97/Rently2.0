const mongoose = require("mongoose");
const validator = require("validator");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    trim: true,
    required: [true, "First Name Required"],
  },
  lastName: {
    type: String,
    trim: true,
    required: [true, "Last Name Required"],
  },
  email: {
    type: String,
    required: [true, "Email is required"], // Fixed typo: 'requried' -> 'required'
    trim: true,
    lowercase: true,
    validate: [validator.isEmail, "Enter a valid email"],
    unique: true,
  },
  password: {
    type: String,
    required: [true, "Password is required"], // Fixed typo: 'requried' -> 'required'
    minLength: [8, "Minimum length 8"], // Fixed typo: 'legth' -> 'length'
  },
  role: {
    type: String,
    enum: {
      values: ["tenant", "landlord"],
      message: "{VALUE} is not a valid role", // Optional custom error message
    },
    default: "landlord",
  },
  needsTutorial: { type: Boolean, default: true },
  isDemo: { type: Boolean, default: false },
  stripeAccountId: { type: String, default: null },
  stripeOnboarded: { type: Boolean, default: false },
  sessionVersion: { type: Number, default: 0 },
  passwordResetHash: { type: String, select: false, index: true, sparse: true },
  passwordResetExpires: { type: Date, select: false },
}, { optimisticConcurrency: true });

// Pre-save hook for hashing password
userSchema.pre("save", async function () {
  if (!this.isNew && this.isModified("email")) {
    this.passwordResetHash = undefined;
    this.passwordResetExpires = undefined;
  }
  if (!this.isModified("password")) return;

  if (!this.isNew) {
    this.sessionVersion = (this.sessionVersion || 0) + 1;
    this.passwordResetHash = undefined;
    this.passwordResetExpires = undefined;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Static method for login
userSchema.statics.login = async function (email, password) {
  const user = await this.findOne({ email });
  if (!user) throw Object.assign(new Error("Invalid email or password"), { statusCode: 401 });

  const match = await bcrypt.compare(password, user.password);
  if (!match) throw Object.assign(new Error("Invalid email or password"), { statusCode: 401 });

  return user;
};

const User = mongoose.model("user", userSchema);

module.exports = User;
