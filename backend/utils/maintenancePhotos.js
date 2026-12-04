const path = require("node:path");
const fs = require("node:fs/promises");
const { randomUUID } = require("node:crypto");
const { httpError } = require("./errors");
const { validateFile } = require("./roomDocuments");
const types = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };
function directory() {
  const result = path.resolve(process.env.MAINTENANCE_UPLOAD_DIR || path.join(__dirname, "..", "storage", "maintenance"));
  const publicDir = path.resolve(process.env.UPLOAD_DIR || path.join(__dirname, "..", "uploads"));
  const relative = path.relative(publicDir, result);
  if (!relative || (!relative.startsWith("..") && !path.isAbsolute(relative))) throw httpError(500, "Maintenance photos require private storage");
  return result;
}
function filePath(key) {
  if (typeof key !== "string" || !/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(key)) throw httpError(400, "Invalid photo location");
  return path.join(directory(), key);
}
async function remove(photos) {
  for (const photo of photos) {
    try { await fs.unlink(filePath(photo.storageKey)); }
    catch (error) { if (error.code !== "ENOENT") console.error("Maintenance photo cleanup failed:", error.code); }
  }
}
async function save(files, photos) {
  for (const file of files) {
    if (!types[file.mimetype]) throw httpError(400, "Photos must be JPG, PNG or WEBP images");
    validateFile(file);
  }
  if (files.length) await fs.mkdir(directory(), { recursive: true });
  for (const file of files) {
    const photo = { storageKey: randomUUID() + types[file.mimetype], name: path.basename(file.originalname).replace(/[\x00-\x1f\x7f]/g, "").slice(0, 150) || "Photo", mimeType: file.mimetype, size: file.size };
    photos.push(photo);
    await fs.writeFile(filePath(photo.storageKey), file.buffer, { flag: "wx" });
  }
}
module.exports = { filePath, save, remove };
