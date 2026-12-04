const fs = require("node:fs/promises");
const path = require("node:path");
const { httpError } = require("./errors");

const MAX_DOCUMENTS = 20;
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const types = { "application/pdf": ".pdf", "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };
function directory() {
  const location = path.resolve(process.env.ROOM_DOCUMENT_DIR || path.join(__dirname, "..", "storage", "room-documents"));
  const publicUploads = path.resolve(process.env.UPLOAD_DIR || path.join(__dirname, "..", "uploads"));
  const relative = path.relative(publicUploads, location);
  if (!relative || (!relative.startsWith("..") && !path.isAbsolute(relative))) throw httpError(500, "Room document storage must be separate from public image uploads");
  return location;
}
function filePath(key) {
  if (!/^[a-f0-9-]{36}\.(pdf|jpg|png|webp)$/.test(key)) throw httpError(400, "Invalid document location");
  return path.join(directory(), key);
}
function validateFile(file) {
  const buffer = file.buffer;
  const valid = file.mimetype === "application/pdf" ? buffer.subarray(0, 5).toString() === "%PDF-"
    : file.mimetype === "image/jpeg" ? buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
    : file.mimetype === "image/png" ? buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    : file.mimetype === "image/webp" ? buffer.subarray(0, 4).toString() === "RIFF" && buffer.subarray(8, 12).toString() === "WEBP" : false;
  if (!valid) throw httpError(400, "File contents must match a PDF, JPG, PNG or WEBP document");
}
const publicDocument = document => ({ _id: document._id, name: document.name, size: document.size, mimeType: document.mimeType, uploadedAt: document.uploadedAt });
async function removeFiles(documents) {
  for (const document of documents || []) {
    try { await fs.unlink(filePath(document.storageKey)); }
    catch (error) { if (error.code !== "ENOENT") console.error("Room document cleanup failed:", error.message); }
  }
}
module.exports = { MAX_DOCUMENTS, MAX_FILE_SIZE, types, directory, filePath, validateFile, publicDocument, removeFiles };
