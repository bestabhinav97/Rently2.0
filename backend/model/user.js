const mongoose = require("mongoose");
const validator = require("validator");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, "First Name Required"],
  },
  lastName: {
    type: String,
    required: [true, "Last Name Required"],
  },
  email: {
    type: String,
    required: [true, "Email is required"], // Fixed typo: 'requried' -> 'required'
    validate: [validator.isEmail, "Enter a valid email"],
    unique: true,
  },
  password: {
    type: String,
    required: [true, "Password is required"], // Fixed typo: 'requried' -> 'required'
    minLength: [7, "Minimum length 7"], // Fixed typo: 'legth' -> 'length'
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
});

// Pre-save hook for hashing password
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Static method for login
userSchema.statics.login = async function (email, password) {
  const user = await this.findOne({ email });
  if (!user) throw new Error("Incorrect email or user doesnt exist");

  const match = await bcrypt.compare(password, user.password);
  if (!match) throw new Error("Incorrect Password");

  return user;
};

const User = mongoose.model("user", userSchema);

module.exports = User;
