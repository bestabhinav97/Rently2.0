const multer = require("multer");
const path = require("path");

// Configure where files are stored
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },

  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1e9);

    cb(null, uniqueName + path.extname(file.originalname));
  },
});

// Allow only image files
const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error("Only JPG, JPEG, PNG and WEBP image files are allowed"),
      false,
    );
  }
};

// Create multer instance
const upload = multer({
  storage,
  fileFilter,

  limits: {
    files: 3, // max 3 images
    fileSize: 5 * 1024 * 1024, // 5MB per image
  },
});

module.exports = upload;
