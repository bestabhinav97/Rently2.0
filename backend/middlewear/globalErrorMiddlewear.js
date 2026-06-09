const multer = require("multer");

const errorHandler = (err, req, res, next) => {
  // Log full error for server-side debugging
  console.error(err);

  // 1. Default values
  let statusCode = err.statusCode || 500;
  let message = err.message || "Something went wrong";

  // 2. Intercept Multer-specific errors to give them a 400 status and clear text
  if (err instanceof multer.MulterError) {
    statusCode = 400; // Client-side error

    if (err.code === "LIMIT_FILE_SIZE") {
      message = "File size is too large. Maximum limit per image is 5MB.";
    } else if (err.code === "LIMIT_FILE_COUNT") {
      message = "You can only upload a maximum of 3 images.";
    } else {
      message = err.message; // Fallback for other multer errors
    }
  }

  // 3. Intercept your custom fileFilter Error to make it a 400 instead of a 500
  // (Multer's fileFilter passes plain Errors, so we check for your specific message text)
  if (err.message && err.message.includes("Only JPG, JPEG, PNG and WEBP")) {
    statusCode = 400;
  }

  // Send consistent error response to client
  res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = errorHandler;
