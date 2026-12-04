const mongoose = require("mongoose");
const Rent = require("../model/rentPayment");
const Payment = require("../model/payment");
const User = require("../model/user");
const getStripe = require("../utils/stripe");
const fulfill = require("../utils/fulfillPayment");
const { httpError } = require("../utils/errors");
const origin = () => process.env.CLIENT_ORIGIN || "http://localhost:5173";
const ownedPayment = async (req) => {
  const id = req.query.session_id || req.body?.sessionId;
  if (typeof id !== "string" || !id.startsWith("cs_") || id.length > 255) throw httpError(400,"Valid checkout session required");
  const payment = await Payment.findOne({stripeSessionId:id}).populate("tenantId");
  if (!payment || String(payment.tenantId?.tenantUserId) !== String(req.userId)) throw httpError(404,"Checkout not found");
  return payment;
};
module.exports.payRent = async(req,res,next) => {
  try {
    const stripe = getStripe();
    let payment;
    await mongoose.connection.transaction(async () => {
      const rent = await Rent.findById(req.body.rentPaymentId).populate("tenantId").populate("houseId");
      if (!rent?.houseId || !rent?.tenantId) throw httpError(404,"Rent not found");
      if (rent.tenantId.status === "moved-out") throw httpError(409,"This tenancy has ended. Your payment history and receipts remain available.");
      if (String(rent.tenantId.tenantUserId) !== String(req.userId)) throw httpError(403,"This rent bill does not belong to you");
      if (rent.status==="paid" || rent.amountPaid>=rent.rentAmount) throw httpError(409,"This rent bill is already paid");
      const landlord = await User.findOneAndUpdate({_id:rent.tenantId.landlordId},{$inc:{__v:1}},{returnDocument:"after"});
      if (!landlord?.stripeAccountId || !landlord.stripeOnboarded) throw httpError(409,"Your landlord must finish payment setup before you can pay online");
      payment = await Payment.findOne({rentPaymentId:rent._id,status:"pending"});
      if (!payment) {
        await Rent.updateOne({_id:rent._id},{$inc:{__v:1}});
        payment = await Payment.create({
          tenantId:rent.tenantId._id,landlordId:landlord._id,rentPaymentId:rent._id,
          houseId:rent.houseId._id,roomId:rent.roomId,amount:Number((rent.rentAmount-rent.amountPaid).toFixed(2)),
          amountPaidBefore:rent.amountPaid,checkoutName:"Rent - "+rent.houseId.name+" ("+rent.month+"/"+rent.year+")",
          destinationAccount:landlord.stripeAccountId,
        });
      }
    });
    if (payment.stripeSessionId) {
      const checkout = await stripe.checkout.sessions.retrieve(payment.stripeSessionId);
      if (checkout.payment_status==="paid") {
        await fulfill(checkout);
        return res.json({success:true,url:origin()+"/payment-success?session_id="+checkout.id});
      }
      if (checkout.status==="open") return res.json({success:true,url:checkout.url});
      await Payment.updateOne({_id:payment._id,status:"pending"},{$set:{status:"failed"}});
      return module.exports.payRent(req,res,next);
    }
    const checkout = await stripe.checkout.sessions.create({
      payment_method_types:["card"],mode:"payment",
      line_items:[{price_data:{currency:payment.currency,product_data:{name:payment.checkoutName},
        unit_amount:Math.round(payment.amount*100)},quantity:1}],
      payment_intent_data:{transfer_data:{destination:payment.destinationAccount}},
      metadata:{paymentId:String(payment._id)},
      success_url:origin()+"/payment-success?session_id={CHECKOUT_SESSION_ID}",
      cancel_url:origin()+"/payment-cancelled?session_id={CHECKOUT_SESSION_ID}",
    },{idempotencyKey:"rently-checkout-"+payment._id});
    await Payment.updateOne({_id:payment._id},{$set:{stripeSessionId:checkout.id,checkoutExpiresAt:new Date(checkout.expires_at*1000)}});
    res.json({success:true,url:checkout.url});
  } catch(error) {
    if(error.type==="StripeInvalidRequestError") {
      await Payment.updateMany({rentPaymentId:req.body.rentPaymentId,status:"pending",stripeSessionId:{$exists:false}},{$set:{status:"failed"}});
    }
    next(error);
  }
};
module.exports.getCheckoutStatus = async(req,res,next) => {
  try {
    const payment=await ownedPayment(req);
    if(payment.status!=="succeeded") {
      const checkout=await getStripe().checkout.sessions.retrieve(payment.stripeSessionId);
      if(checkout.payment_status==="paid") await fulfill(checkout);
      else if(checkout.status==="expired") await Payment.updateOne({_id:payment._id,status:"pending"},{$set:{status:"failed"}});
    }
    const updated=await Payment.findById(payment._id);
    res.json({success:true,data:{status:updated.status,paymentId:updated._id,amount:updated.amount,currency:updated.currency}});
  } catch(error){next(error);}
};
module.exports.cancelCheckout = async(req,res,next) => {
  try {
    const payment=await ownedPayment(req);
    const stripe=getStripe(), checkout=await stripe.checkout.sessions.retrieve(payment.stripeSessionId);
    if(checkout.payment_status==="paid") { await fulfill(checkout); return res.json({success:true,data:{status:"succeeded"}}); }
    if(checkout.status==="open") await stripe.checkout.sessions.expire(checkout.id);
    await Payment.updateOne({_id:payment._id,status:"pending"},{$set:{status:"cancelled"}});
    res.json({success:true,data:{status:"cancelled"}});
  } catch(error){next(error);}
};
module.exports.handleStripeWebhook = async(req,res,next) => {
  let event;
  try {
    if(!process.env.STRIPE_WEBHOOK_SECRET) throw httpError(503,"Webhook is not configured");
    event=getStripe().webhooks.constructEvent(req.body,req.headers["stripe-signature"],process.env.STRIPE_WEBHOOK_SECRET);
  } catch(error) { return res.status(error.statusCode || 400).json({success:false,message:"Webhook verification failed"}); }
  try {
    if(["checkout.session.completed","checkout.session.async_payment_succeeded"].includes(event.type)) await fulfill(event.data.object);
    if(["checkout.session.expired","checkout.session.async_payment_failed"].includes(event.type)) {
      await Payment.updateOne({stripeSessionId:event.data.object.id,status:"pending"},{$set:{status:"failed"}});
    }
    if(event.type==="account.updated") {
      const a=event.data.object;
      await User.updateOne({stripeAccountId:a.id},{$set:{stripeOnboarded:!!(a.details_submitted && a.charges_enabled && a.payouts_enabled)}});
    }
    res.json({received:true});
  } catch(error){next(error);}
};
