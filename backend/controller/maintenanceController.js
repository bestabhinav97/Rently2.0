const mongoose = require("mongoose");
const Request = require("../model/maintenanceRequest");
const Tenant = require("../model/tenant");
const House = require("../model/house");
const Room = require("../model/room");
const { httpError } = require("../utils/errors");
const { scalar, option, paging, literalRegex } = require("../utils/listQuery");
const photos = require("../utils/maintenancePhotos");
const statuses = ["open", "in-progress", "resolved"];
const ownership = req => req.user.role === "landlord" ? { landlordId: req.userId } : { tenantUserId: req.userId };
const activeFilter = req => ({ tenantUserId: req.userId, status: { $ne: "moved-out" } });
const update = (req, kind, body) => ({ kind, body, authorRole: req.user.role, authorName: `${req.user.firstName} ${req.user.lastName}`, createdAt: new Date() });
function publicRequest(doc) {
  const result = doc.toObject ? doc.toObject() : doc;
  result.photos = (result.photos || []).map(({ _id, name, mimeType, size }) => ({ _id, name, mimeType, size }));
  return result;
}
async function owned(req, includeKeys = false) {
  let query = Request.findOne({ _id: req.params.requestId, ...ownership(req) });
  if (includeKeys) query = query.select("+photos.storageKey");
  const doc = await query;
  if (!doc) throw httpError(404, "Maintenance request not found");
  return doc;
}
module.exports.activeTenant = async (req, res, next) => {
  try {
    if (!await Tenant.exists(activeFilter(req))) throw httpError(403, "An active tenancy is required to submit maintenance requests");
    next();
  } catch (error) { next(error); }
};
module.exports.list = async (req, res, next) => {
  try {
    const scope = ownership(req), filter = { ...scope };
    const status = option(req.query.status, "status", statuses);
    const priority = option(req.query.priority, "priority", ["low", "normal", "urgent"]);
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    for (const key of ["houseId", "roomId"]) if (req.query[key]) filter[key] = req.query[key];
    const search = scalar(req.query.search, "search");
    if (search) filter.$or = ["title", "snapshot.houseName", "snapshot.tenantName", "snapshot.roomNumber"].map(key => ({ [key]: literalRegex(search) }));
    const { page: requestedPage, limit } = paging(req.query);
    const total = await Request.countDocuments(filter), pages = Math.max(1, Math.ceil(total / limit)), page = Math.min(requestedPage, pages);
    const [data, counts, residences, tenant] = await Promise.all([
      Request.find(filter).select("-description -updates").sort({ updatedAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
      Request.aggregate([{ $match: { ...scope, [req.user.role === "landlord" ? "landlordId" : "tenantUserId"]: new mongoose.Types.ObjectId(req.userId) } }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
      Request.find(scope).distinct("houseId"),
      req.user.role === "tenant" ? Tenant.findOne(activeFilter(req)).populate("houseId", "name address").populate("roomId", "roomNumber") : null,
    ]);
    const houses = req.user.role === "landlord" ? await House.find({ landlordId: req.userId }).select("name") : [];
    const historical = await Request.aggregate([{ $match: { ...scope, houseId: { $in: residences } } }, { $sort: { createdAt: -1 } }, { $group: { _id: "$houseId", name: { $first: "$snapshot.houseName" } } }]);
    const properties = new Map(historical.map(h => [String(h._id), h]));
    houses.forEach(h => properties.set(String(h._id), { _id: h._id, name: h.name }));
    res.json({ success: true, data: data.map(publicRequest), pagination: { page, pages, total, limit }, summary: Object.fromEntries(counts.map(c => [c._id, c.count])), properties: [...properties.values()], canCreate: !!tenant?.roomId && !!tenant?.houseId, residence: tenant ? { houseName: tenant.houseId?.name, roomNumber: tenant.roomId?.roomNumber } : null });
  } catch (error) { next(error); }
};
module.exports.create = async (req, res, next) => {
  const savedPhotos = [];
  try {
    const title = scalar(req.body.title, "title"), description = scalar(req.body.description, "description", 4000);
    if (!title || !description) throw httpError(400, "A title and description are required");
    const category = option(req.body.category, "category", ["plumbing", "electrical", "heating", "appliance", "other"]);
    const priority = option(req.body.priority, "priority", ["low", "normal", "urgent"]) || "normal";
    if (!category) throw httpError(400, "Choose a category");
    await photos.save(req.files || [], savedPhotos);
    let result;
    await mongoose.connection.transaction(async () => {
      // Share the tenancy write lock with move-out, so a report cannot be submitted after archival.
      const tenant = await Tenant.findOneAndUpdate(activeFilter(req), { $inc: { __v: 1 } }, { returnDocument: "after" });
      if (!tenant) throw httpError(403, "An active tenancy is required to submit maintenance requests");
      const house = await House.findOne({ _id: tenant.houseId, landlordId: tenant.landlordId });
      const room = await Room.findOne({ _id: tenant.roomId, houseId: tenant.houseId, tenantId: tenant._id });
      if (!house || !room) throw httpError(409, "Your room is no longer available");
      result = await Request.create({ landlordId: tenant.landlordId, tenantUserId: req.userId, tenantId: tenant._id, houseId: house._id, roomId: room._id,
        snapshot: { houseName: house.name, houseAddress: house.address, roomNumber: room.roomNumber, tenantName: `${tenant.firstName} ${tenant.lastName}` },
        title, description, category, priority, photos: savedPhotos, updates: [update(req, "submitted", "Request submitted")] });
    });
    res.status(201).json({ success: true, data: publicRequest(result), canComment: true });
  } catch (error) { await photos.remove(savedPhotos); next(error); }
};
module.exports.detail = async (req, res, next) => {
  try {
    const doc = await owned(req);
    const canComment = req.user.role === "landlord" || !!await Tenant.exists({ ...activeFilter(req), _id: doc.tenantId });
    res.json({ success: true, data: publicRequest(doc), canComment });
  } catch (error) { next(error); }
};
module.exports.status = async (req, res, next) => {
  try {
    const status = option(req.body.status, "status", statuses);
    if (!status || !Number.isInteger(req.body.version) || req.body.version < 0) throw httpError(400, "A status and current request version are required");
    const doc = await owned(req);
    if (doc.__v !== req.body.version) throw httpError(409, "This request changed. Refresh it before updating the status.");
    if (doc.status !== status) {
      const result = await Request.findOneAndUpdate({ _id: doc._id, landlordId: req.userId, __v: doc.__v, "updates.999": { $exists: false } },
        { $set: { status, resolvedAt: status === "resolved" ? new Date() : null }, $inc: { __v: 1 }, $push: { updates: update(req, "status", `Status changed to ${status.replace("-", " ")}`) } }, { returnDocument: "after", runValidators: true });
      if (!result) throw httpError(409, "Request changed or activity limit reached. Refresh and try again.");
      return res.json({ success: true, data: publicRequest(result), canComment: true });
    }
    res.json({ success: true, data: publicRequest(doc), canComment: true });
  } catch (error) { next(error); }
};
module.exports.comment = async (req, res, next) => {
  try {
    const body = scalar(req.body.body, "comment", 2000);
    if (!body) throw httpError(400, "Write a message before sending");
    let result;
    await mongoose.connection.transaction(async () => {
      const doc = await owned(req);
      if (req.user.role === "tenant" && !await Tenant.findOneAndUpdate({ ...activeFilter(req), _id: doc.tenantId }, { $inc: { __v: 1 } })) throw httpError(403, "Past maintenance requests are read-only after move-out");
      result = await Request.findOneAndUpdate({ _id: doc._id, ...ownership(req), "updates.999": { $exists: false } }, { $push: { updates: update(req, "comment", body) }, $inc: { __v: 1 } }, { returnDocument: "after" });
      if (!result) throw httpError(409, "The activity limit for this request has been reached");
    });
    res.json({ success: true, data: publicRequest(result), canComment: true });
  } catch (error) { next(error); }
};
module.exports.photo = async (req, res, next) => {
  try {
    const doc = await owned(req, true), photo = doc.photos.id(req.params.photoId);
    if (!photo) throw httpError(404, "Photo not found");
    const file = photos.filePath(photo.storageKey);
    await require("node:fs/promises").access(file).catch(() => { throw httpError(404, "Photo file is unavailable"); });
    res.set({ "Content-Type": photo.mimeType, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Content-Disposition": `inline; filename="photo-${photo._id}${require("node:path").extname(file)}"` });
    res.sendFile(file, error => { if (error) next(error); });
  } catch (error) { next(error); }
};
