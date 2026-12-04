const fs = require("node:fs/promises");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const mongoose = require("mongoose");
const multer = require("multer");
const Room = require("../model/room");
const House = require("../model/house");
const { httpError } = require("../utils/errors");
const documents = require("../utils/roomDocuments");

async function ownedRoom(req) {
  const room = await Room.findById(req.params.roomId).select("+documents");
  if (!room || !await House.exists({ _id: room.houseId, landlordId: req.userId })) throw httpError(404, "Room not found");
  return room;
}
exports.authorize = async (req, res, next) => {
  try { await ownedRoom(req); next(); } catch (error) { next(error); }
};
const upload = multer({
  storage: multer.memoryStorage(), limits: { files: 3, fileSize: documents.MAX_FILE_SIZE, fields: 0 },
  fileFilter: (req, file, callback) => callback(documents.types[file.mimetype] ? null : httpError(400, "Upload PDF, JPG, PNG or WEBP files"), true),
}).array("documents", 3);
exports.parseUpload = (req, res, next) => require("../middlewear/bufferedUploadLimit")(req, res, () => upload(req, res, error => {
  if (error instanceof multer.MulterError) return next(httpError(400, error.code === "LIMIT_FILE_SIZE" ? "Each document must be 10 MB or smaller" : "Upload up to 3 documents at a time"));
  next(error);
}));
exports.list = async (req, res, next) => {
  try { res.json({ success: true, data: (await ownedRoom(req)).documents.map(documents.publicDocument) }); }
  catch (error) { next(error); }
};
exports.upload = async (req, res, next) => {
  const created = [];
  try {
    if (!req.files?.length) throw httpError(400, "Choose at least one document");
    req.files.forEach(documents.validateFile);
    const room = await ownedRoom(req);
    if (room.documents.length + req.files.length > documents.MAX_DOCUMENTS) throw httpError(409, "A room can store up to 20 documents. Remove a document to make space.");
    await fs.mkdir(documents.directory(), { recursive: true });
    for (const file of req.files) {
      const document = { _id: new mongoose.Types.ObjectId(),
        name: path.basename(file.originalname.replace(/\\/g, "/")).replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 180) || "Document",
        storageKey: randomUUID() + documents.types[file.mimetype], mimeType: file.mimetype, size: file.size, uploadedAt: new Date() };
      created.push(document);
      await fs.writeFile(documents.filePath(document.storageKey), file.buffer, { flag: "wx" });
    }
    // Keep the capacity check atomic; a deleted room never receives orphan metadata.
    const updated = await Room.findOneAndUpdate({ _id: room._id,
      $expr: { $lte: [{ $size: { $ifNull: ["$documents", []] } }, documents.MAX_DOCUMENTS - created.length] } },
    { $push: { documents: { $each: created } } }, { returnDocument: "after", runValidators: true }).select("+documents");
    if (!updated) throw httpError(409, "The room changed or its document limit was reached. Refresh and try again.");
    res.status(201).json({ success: true, message: "Documents uploaded", data: updated.documents.map(documents.publicDocument) });
  } catch (error) { await documents.removeFiles(created); next(error); }
};
exports.read = async (req, res, next) => {
  try {
    const room = await ownedRoom(req), document = room.documents.id(req.params.documentId);
    if (!document) throw httpError(404, "Document not found");
    const location = documents.filePath(document.storageKey);
    await fs.access(location).catch(() => { throw httpError(404, "Document file is unavailable"); });
    res.set({ "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Content-Type": document.mimeType });
    if (req.query.download === "true") { res.attachment(document.name); res.type(document.mimeType); }
    else res.set("Content-Disposition", "inline; filename*=UTF-8''" + encodeURIComponent(document.name));
    res.sendFile(location, error => { if (error) next(error); });
  } catch (error) { next(error); }
};
exports.remove = async (req, res, next) => {
  try {
    const room = await ownedRoom(req), document = room.documents.id(req.params.documentId);
    if (!document) throw httpError(404, "Document not found");
    const updated = await Room.findOneAndUpdate({ _id: room._id, "documents._id": document._id },
      { $pull: { documents: { _id: document._id } } }, { returnDocument: "after" }).select("+documents");
    if (!updated) throw httpError(404, "Document no longer exists");
    await documents.removeFiles([document]);
    res.json({ success: true, message: "Document removed", data: updated.documents.map(documents.publicDocument) });
  } catch (error) { next(error); }
};
