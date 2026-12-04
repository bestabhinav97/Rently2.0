const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { randomUUID } = require("crypto");
const directory = process.env.UPLOAD_DIR || path.join(__dirname, "..", "uploads");
const extensions = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };
const storage = multer.diskStorage({
  destination: (req,file,cb) => { fs.mkdir(directory,{recursive:true},error => cb(error,directory)); },
  filename: (req,file,cb) => cb(null,randomUUID()+extensions[file.mimetype]),
});
module.exports = multer({
  storage,
  fileFilter: (req,file,cb) => {
    if (!extensions[file.mimetype]) return cb(Object.assign(new Error("Only JPG, JPEG, PNG and WEBP images are allowed"),{statusCode:400}));
    cb(null,true);
  },
  limits:{files:3,fileSize:5*1024*1024},
});
