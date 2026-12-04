const multer = require("multer");
module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  let status = err.statusCode || err.status || 500;
  let message = err.message || "Something went wrong";
  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors).map((error) => error.message).join(". ");
  }
  if (err.name === "CastError" || err.type === "entity.parse.failed") {
    status = 400; message = "Invalid request data";
  }
  if (err.code === 11000) { status = 409; message = "That record already exists"; }
  if (err.name === "VersionError") { status = 409; message = "Your account changed during this request. Refresh and try again."; }
  if (err instanceof multer.MulterError) {
    status = 400;
    message = err.code === "LIMIT_FILE_SIZE" ? "Each image must be 5 MB or smaller" : "Upload up to 3 images";
  }
  if (err.message?.includes("Only JPG")) status = 400;
  if (status >= 500) {
    console.error("Request failed:", err.message);
    if (process.env.NODE_ENV === "production") message = "Server error. Please try again.";
  }
  res.status(status).json({ success: false, message });
};
