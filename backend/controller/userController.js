const User = require("../model/user");
const bcrypt = require("bcrypt");

module.exports.editUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, email, currentPassword, password } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // Password change flow
    if (password) {
      if (!currentPassword) {
        return res
          .status(400)
          .json({ success: false, message: "Current password is required" });
      }

      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res
          .status(400)
          .json({ success: false, message: "Current password is incorrect" });
      }

      user.password = await bcrypt.hash(password, 10);
    }

    // Profile fields — only update what was sent
    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (email !== undefined) user.email = email;

    await user.save();

    const { password: _, ...userData } = user.toObject();

    res.status(200).json({ success: true, data: userData });
  } catch (error) {
    next(error);
  }
};

module.exports.completeTutorial = async (req, res) => {
  try {
    // 1. Get the user ID attached by your authMiddlewear
    // Note: Double check if your middleware sets req.user.id, req.user._id, or req.userId
    const userId = req.userId;

    // 2. Update the flag in MongoDB
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { needsTutorial: false },
      { new: true }, // Returns the updated document
    ).select("-password"); // Exclude password for security

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // 3. Send back the updated user data to your React frontend
    return res.status(200).json({
      message: "Tutorial marked as complete",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error updating tutorial status:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
