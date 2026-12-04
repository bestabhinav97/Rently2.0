const Rent = require("../model/rentPayment");
const { httpError } = require("./errors");
const effectiveStatus = (rent, now = new Date()) => {
  if (rent.amountPaid >= rent.rentAmount) return "paid";
  if (rent.amountPaid > 0) return "partial";
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return new Date(rent.dueDate).getTime() < today ? "overdue" : "pending";
};
const serializeRent = (rent) => {
  const data = rent.toObject ? rent.toObject() : { ...rent };
  return { ...data, status: effectiveStatus(data) };
};
const generate = async (tenant, room, now = new Date()) => {
  const moveIn = new Date(tenant.moveInDate);
  const start = Date.UTC(moveIn.getUTCFullYear(), moveIn.getUTCMonth(), 1);
  const end = Math.max(
    Date.UTC(moveIn.getUTCFullYear(), moveIn.getUTCMonth() + 12, 1),
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 12, 1),
  );
  if (!Number.isFinite(start) || (end - start) / 86400000 > 365 * 100) {
    throw httpError(400, "Move-in date is outside the supported range");
  }
  const operations = [];
  for (let cursor = new Date(start); cursor.getTime() < end; cursor.setUTCMonth(cursor.getUTCMonth() + 1)) {
    const month = cursor.getUTCMonth() + 1, year = cursor.getUTCFullYear();
    operations.push({ updateOne: {
      filter: { tenantId: tenant._id, month, year },
      update: { $setOnInsert: {
        tenantId: tenant._id, roomId: room._id, houseId: tenant.houseId,
        month, year, rentAmount: room.roomRent,
        dueDate: new Date(Math.max(cursor.getTime(), moveIn.getTime())),
        amountPaid: 0, status: "pending",
      } }, upsert: true,
    } });
  }
  const result = await Rent.bulkWrite(operations);
  return result.upsertedCount;
};
module.exports = { generate, effectiveStatus, serializeRent };
