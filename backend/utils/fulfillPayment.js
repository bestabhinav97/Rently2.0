const mongoose = require("mongoose");
const Payment = require("../model/payment");
const Rent = require("../model/rentPayment");
const { httpError } = require("./errors");
module.exports = async (checkout) => {
  if (checkout.payment_status !== "paid") return;
  await mongoose.connection.transaction(async () => {
    const record = await Payment.findOne({ stripeSessionId: checkout.id }) ||
      (checkout.metadata?.paymentId && await Payment.findById(checkout.metadata.paymentId));
    if (!record) throw httpError(404, "Payment record not found");
    if (record.status === "succeeded") return;
    if (checkout.amount_total !== Math.round(record.amount * 100) || checkout.currency !== record.currency ||
        (record.stripeSessionId && record.stripeSessionId !== checkout.id)) throw httpError(409, "Checkout does not match the payment");
    const rent = await Rent.findById(record.rentPaymentId);
    if (!rent) throw httpError(409, "Rent record no longer exists");
    const expected = record.amountPaidBefore + record.amount;
    if (Math.round(rent.amountPaid * 100) !== Math.round(record.amountPaidBefore * 100) ||
        Math.round(expected * 100) > Math.round(rent.rentAmount * 100)) throw httpError(409, "Rent balance changed during checkout");
    rent.amountPaid = expected;
    rent.status = expected >= rent.rentAmount ? "paid" : "partial";
    rent.paidDate = new Date();
    await rent.save();
    record.status = "succeeded";
    record.stripeSessionId = checkout.id;
    record.stripePaymentIntentId = typeof checkout.payment_intent === "string" ? checkout.payment_intent : checkout.payment_intent?.id;
    record.paidAt = rent.paidDate;
    await record.save();
  });
};
