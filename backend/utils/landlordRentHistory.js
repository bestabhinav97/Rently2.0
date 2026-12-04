const mongoose = require("mongoose");
const Payment = require("../model/payment");
const House = require("../model/house");
const Tenant = require("../model/tenant");
const Rent = require("../model/rentPayment");
const Room = require("../model/room");
const { scalar, option, paging, literalRegex } = require("./listQuery");
const { httpError } = require("./errors");
function date(value, name) {
  const text = scalar(value, name, 10);
  if (!text) return null;
  const result = new Date(text + "T00:00:00.000Z");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || Number.isNaN(result.getTime()) || result.toISOString().slice(0, 10) !== text) throw httpError(400, `Invalid ${name} date`);
  return result;
}
module.exports = async req => {
  const { page: requestedPage, limit } = paging(req.query);
  const scope = { landlordId: new mongoose.Types.ObjectId(req.userId) }, filter = { ...scope };
  const status = option(req.query.status, "status", ["succeeded", "pending", "failed", "cancelled"]);
  const method = option(req.query.method, "payment method", ["stripe", "manual"]);
  if (status) filter.status = status;
  if (method) filter.method = method;
  if (req.query.houseId) filter.houseId = new mongoose.Types.ObjectId(req.query.houseId);
  const from = date(req.query.from, "from"), to = date(req.query.to, "to");
  if (from && to && from > to) throw httpError(400, "The start date must be before the end date");
  const pipeline = [{ $match: filter }];
  for (const [model, localField, as] of [[Tenant, "tenantId", "tenant"], [Rent, "rentPaymentId", "rent"], [House, "houseId", "house"], [Room, "roomId", "room"]]) {
    pipeline.push({ $lookup: { from: model.collection.name, localField, foreignField: "_id", as } }, { $set: { [as]: { $first: "$" + as } } });
  }
  pipeline.push({ $set: {
    date: { $ifNull: ["$paidAt", "$createdAt"] },
    houseName: { $ifNull: ["$snapshot.houseName", { $ifNull: ["$house.name", "Former property"] }] },
    houseAddress: { $ifNull: ["$snapshot.houseAddress", "$house.address"] },
    roomNumber: { $ifNull: ["$snapshot.roomNumber", "$room.roomNumber"] },
    tenantName: { $ifNull: ["$snapshot.tenantName", { $concat: [{ $ifNull: ["$tenant.firstName", "Former"] }, " ", { $ifNull: ["$tenant.lastName", "tenant"] }] }] },
    tenantEmail: "$tenant.email", month: "$rent.month", year: "$rent.year",
  } });
  const dateRange = {};
  if (from) dateRange.$gte = from;
  if (to) dateRange.$lt = new Date(to.getTime() + 86400000);
  if (from || to) pipeline.push({ $match: { date: dateRange } });
  const search = scalar(req.query.search, "search");
  if (search) pipeline.push({ $match: { $or: ["houseName", "tenantName", "tenantEmail", "roomNumber"].map(key => ({ [key]: literalRegex(search) })) } });
  // Count before paging so totals describe the complete filtered ledger.
  const [totals] = await Payment.aggregate([...pipeline, { $facet: {
    count: [{ $count: "total" }],
    statuses: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
    collected: [{ $match: { status: "succeeded" } }, { $group: { _id: { $toUpper: "$currency" }, amount: { $sum: "$amount" } } }],
  } }]);
  const total = totals.count[0]?.total || 0, pages = Math.max(1, Math.ceil(total / limit)), page = Math.min(requestedPage, pages);
  const data = await Payment.aggregate([...pipeline, { $sort: { date: -1, _id: -1 } }, { $skip: (page - 1) * limit }, { $limit: limit }, { $project: {
    _id: 1, houseId: 1, roomId: 1, tenantId: 1, houseName: 1, houseAddress: 1, roomNumber: 1, tenantName: 1, tenantEmail: 1, month: 1, year: 1, amount: 1, currency: 1, status: 1, method: 1, date: 1, paidAt: 1,
  } }]);
  const [houses, historical] = await Promise.all([
    House.find(scope).select("name").lean(),
    Payment.aggregate([{ $match: scope }, { $lookup: { from: House.collection.name, localField: "houseId", foreignField: "_id", as: "house" } }, { $group: { _id: "$houseId", name: { $first: { $ifNull: ["$snapshot.houseName", { $first: "$house.name" }] } } } }]),
  ]);
  const properties = new Map(historical.map(h => [String(h._id), { ...h, name: h.name || "Former property" }]));
  houses.forEach(h => properties.set(String(h._id), h));
  return { success: true, data, pagination: { page, pages, total, limit }, summary: { counts: Object.fromEntries(totals.statuses.map(c => [c._id, c.count])), collected: totals.collected.map(c => ({ currency: c._id, amount: c.amount })) }, properties: [...properties.values()] };
};
