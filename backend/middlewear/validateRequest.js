const mongoose = require("mongoose");
const { httpError } = require("../utils/errors");
module.exports = (req, res, next) => {
  const identifiers = ["id", "houseId", "roomId", "tenantId", "rentPaymentId", "_id", "paymentId", "documentId", "requestId", "photoId"];
  for (const source of [req.params, req.body, req.query]) {
    for (const key of identifiers) {
      if (source?.[key] !== undefined && !mongoose.isObjectIdOrHexString(source[key])) {
        return next(httpError(400, "Invalid " + key));
      }
    }
  }
  next();
};
