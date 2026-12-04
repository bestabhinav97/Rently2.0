const payment = require("../model/payment");
const Tenant = require("../model/tenant");
const User = require("../model/user");
const bcrypt = require("bcrypt");
const getStripe = require("../utils/stripe");
const { httpError } = require("../utils/errors");
const { publicUser, sign, cookieOptions } = require("../utils/session");
const { validPassword, message: passwordMessage } = require("../utils/passwordPolicy");
const path = require("path");
const fs = require("fs");
const Mongoose = require("mongoose");
const PDFDocument = require("pdfkit");

//secure
// 1. Replaces mutable body parameters with strict route params to prevent account spoofing.
// 2. Eradicates security overrides by validating context ownership natively against req.userId.
// 3. Sanitizes body schema destructuring to block unintended property modifications.
module.exports.editUser = async (req, res, next) => {
  try {
    const authUserId = req.userId;
    const { firstName, lastName, email, currentPassword, password } = req.body;

    const user = await User.findById(authUserId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (password !== undefined) {
      if (typeof currentPassword !== "string") throw httpError(400, "Current password is required");
      if (!currentPassword) {
        return res
          .status(400)
          .json({ success: false, message: "Current password is required" });
      }

      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res
          .status(400)
          .json({ success: false, message: "Current password is incorrect" });
      }

      if (!validPassword(password)) {
        throw httpError(400, passwordMessage);
      }
      user.password = password;
    }

    for (const field of ["firstName","lastName","email"]) {
      if(req.body[field]!==undefined && (typeof req.body[field]!=="string" || !req.body[field].trim())) throw httpError(400,"Profile fields cannot be empty");
    }
    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (email !== undefined) user.email = email;

    await user.save();
    if (password !== undefined) res.cookie("login", sign(user), { ...cookieOptions, maxAge: 7 * 86400000 });

    const userData = publicUser(user);

    return res.status(200).json({ success: true, data: userData });
  } catch (error) {
    next(error);
  }
};

//secure
// 1. Replaces inline error structures with centralized express error handler piping.
// 2. Employs fine-grained output selection options to drop protected hash entries.
module.exports.completeTutorial = async (req, res, next) => {
  try {
    const userId = req.userId;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { needsTutorial: false },
      { returnDocument: "after" },
    ).select("-password");

    if (!updatedUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Tutorial marked as complete",
      data: publicUser(updatedUser),
    });
  } catch (error) {
    next(error);
  }
};

//secure
// 1. Removes debug prints while verifying Stripe account instantiation parameters.
// 2. Chains state mutations through verified local resource entities explicitly.
module.exports.createConnectLink = async (req, res, next) => {
  try {
    const userId = req.userId;
    const user = await User.findById(userId);

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    let userStripeAccountId = user.stripeAccountId;

    if (!userStripeAccountId) {
      const account = await getStripe().accounts.create({
        type: "express",
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true },
        },
      }, { idempotencyKey: "rently-connect-" + user._id + "-" + user.__v });

      userStripeAccountId = account.id;
      user.stripeAccountId = userStripeAccountId;
      user.stripeOnboarded = false;
      await user.save();
    }

    const accountLink = await getStripe().accountLinks.create({
      account: userStripeAccountId,
      refresh_url: `${process.env.CLIENT_ORIGIN || "http://localhost:5173"}/settings?tab=payment&status=reconnected`,
      return_url: `${process.env.CLIENT_ORIGIN || "http://localhost:5173"}/settings?tab=payment&status=success`,
      type: "account_onboarding",
    });

    return res.status(200).json({ success: true, data: accountLink.url, url: accountLink.url });
  } catch (error) {
    next(error);
  }
};

//secure
// 1. Normalizes custom payload wrappers for deterministic layout structures.
// 2. Clears raw object traces from active logging processes during run operations.
module.exports.getMe = async(req,res,next) => {
  try {
    const user=await User.findById(req.userId);
    if(!user) throw httpError(404,"User not found");
    if(user.stripeAccountId && req.query.refreshStripe==="true") {
      const a=await getStripe().accounts.retrieve(user.stripeAccountId);
      user.stripeOnboarded=!!(a.details_submitted && a.charges_enabled && a.payouts_enabled);
      await user.save();
    }
    res.json({success:true,data:publicUser(user)});
  } catch(error){next(error);}
};

//secure
// 1. Applies access validation parameters prior to requesting vendor access components.
// 2. Restores error route propagation via native application middleware.
module.exports.getStripeLoginLink = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);

    if (!user || !user.stripeAccountId) {
      return res.status(400).json({
        success: false,
        message: "No Stripe account connected",
      });
    }

    const loginLink = await getStripe().accounts.createLoginLink(
      user.stripeAccountId,
    );

    return res.status(200).json({
      success: true,
      data: loginLink.url,
      url: loginLink.url,
    });
  } catch (error) {
    next(error);
  }
};

//secure
// 1. Shields relational document settings using internal execution context values.
// 2. Restructures JSON formats to achieve integration continuity targets.
module.exports.disconnectStripe = async (req, res, next) => {
  try {
    const userId = req.userId;
    await Mongoose.connection.transaction(async () => {
      const user = await User.findOneAndUpdate({_id:userId},{$inc:{__v:1}},{returnDocument:"after"});
      if (!user) throw httpError(404, "User not found");
      if (await payment.exists({landlordId:userId,status:"pending"})) throw httpError(409,"Complete or cancel open checkouts before disconnecting Stripe");
      user.stripeAccountId = null; user.stripeOnboarded = false;
      await user.save();
    });

    return res.status(200).json({
      success: true,
      message: "Stripe disconnected successfully",
    });
  } catch (error) {
    next(error);
  }
};

//secure
// 1. Implements strict polymorphism verification checking role designations.
// 2. Scopes transactional ledger arrays according to specific user identities.
module.exports.getRentHistory = async (req, res, next) => {
  try {
    if (req.user.role === "landlord" && req.query.page !== undefined) return res.json(await require("../utils/landlordRentHistory")(req));
    const userId = req.userId;
    const user = await User.findById(userId);

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const populateOptions = {
      path: "rentPaymentId",
      populate: [
        { path: "roomId", select: "roomNumber" },
        { path: "houseId", select: "name address" },
      ],
    };

    let rentHistory;

    if (user.role === "landlord") {
      rentHistory = await payment
        .find({ landlordId: userId })
        .populate(populateOptions)
        .sort({ paidAt: -1 });
    } else {
      const tenantIds = await Tenant.find({ tenantUserId: userId }).distinct("_id");

      if (!tenantIds.length) return res.json({success:true,data:[],outstanding:0,movedOut:false});

      rentHistory = await payment
        .find({ tenantId: { $in: tenantIds } })
        .populate(populateOptions)
        .sort({ paidAt: -1 });
    }

    const outstanding = user.role==="tenant" ? await require("../model/rentPayment").countDocuments({
      tenantId:{$in:await Tenant.find({tenantUserId:userId,status:{$ne:"moved-out"}}).distinct("_id")},$expr:{$lt:["$amountPaid","$rentAmount"]},
    }) : 0;
    const movedOut = user.role === "tenant" && !await Tenant.exists({tenantUserId:userId,status:{$ne:"moved-out"}})
      && !!await Tenant.exists({tenantUserId:userId,status:"moved-out"});
    res.status(200).json({success:true,data:rentHistory,outstanding,movedOut});
  } catch (error) {
    next(error);
  }
};

//secure
// 1. Validates paymentId format before compiling layout elements.
// 2. Verifies mutual access matching either landlordId or tenantUserId bounds.
// 3. Extricates terminal logs to secure runtime operations against leakage hazards.
module.exports.generateInvoice = async (req, res, next) => {
  try {
    const { paymentId } = req.query;
    const authUserId = req.userId;

    if (!paymentId || !Mongoose.Types.ObjectId.isValid(paymentId)) {
      return res
        .status(400)
        .json({ success: false, message: "Valid Payment ID is required" });
    }

    const paymentDoc = await payment
      .findById(paymentId)
      .populate("tenantId")
      .populate({
        path: "rentPaymentId",
        populate: [
          { path: "roomId", select: "roomNumber" },
          { path: "houseId", select: "name address" },
        ],
      });

    if (!paymentDoc) {
      return res
        .status(404)
        .json({ success: false, message: "Invoice data not found" });
    }

    const isTenant =
      paymentDoc.tenantId?.tenantUserId?.toString() === authUserId.toString();
    const isLandlord =
      paymentDoc.landlordId?.toString() === authUserId.toString();

    if (!isTenant && !isLandlord) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized to access this invoice",
      });
    }

    if(paymentDoc.status!=="succeeded") throw httpError(409,"Receipts are available only for completed payments");
    const record = paymentDoc.rentPaymentId || {};
    const houseName = paymentDoc.snapshot?.houseName || record.houseId?.name || "N/A";
    const houseAddress = paymentDoc.snapshot?.houseAddress || record.houseId?.address || "N/A";
    const roomNumber = paymentDoc.snapshot?.roomNumber || record.roomId?.roomNumber || "N/A";

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=Invoice-${paymentId.substring(0, 8)}.pdf`,
    );

    const doc = new PDFDocument({ margin: 50 });
    doc.pipe(res);

    const logoPath = path.join(__dirname, "../assets/logo.png");

    if (fs.existsSync(logoPath)) {
      doc.image(logoPath, 50, 45, { width: 100 });
    } else {
      doc
        .fontSize(18)
        .fillColor("#4F46E5")
        .text("Rently", 50, 50, { bold: true });
    }

    doc
      .fillColor("#111827")
      .fontSize(22)
      .text("RENT RECEIPT / INVOICE", 200, 50, { align: "right" });
    doc.moveDown(1.5);

    doc.fontSize(10).fillColor("#4B5563");
    doc.text(`Invoice ID: ${paymentDoc._id}`, 50, 120);
    doc.text(
      `Transaction ID: ${paymentDoc.stripePaymentIntentId || "N/A"}`,
      50,
      135,
    );
    doc.text(
      `Payment Date: ${paymentDoc.paidAt ? new Date(paymentDoc.paidAt).toLocaleDateString() : "N/A"}`,
      50,
      150,
    );

    doc.text("Property Details:", 350, 120, { align: "right" });
    doc.text(`${houseName}, Room ${roomNumber}`, 350, 135, { align: "right" });
    doc.text(houseAddress, 350, 150, { align: "right" });

    doc.moveTo(50, 180).lineTo(550, 180).strokeColor("#E5E7EB").stroke();

    doc.fillColor("#111827").fontSize(12).text("Description", 70, 210);
    doc.text("Status", 350, 210, { width: 90, align: "center" });
    doc.text("Amount", 450, 210, { width: 100, align: "right" });

    doc.moveTo(50, 230).lineTo(550, 230).strokeColor("#F3F4F6").stroke();

    const billingPeriod =
      record.month && record.year
        ? `Rent for Month ${record.month}/${record.year}`
        : "Rent Payment";
    doc.fontSize(11).fillColor("#374151");
    doc.text(billingPeriod, 70, 250);
    doc.text((paymentDoc.status || "succeeded").toUpperCase(), 350, 250, {
      width: 90,
      align: "center",
    });

    const formattedAmount = (paymentDoc.currency || "inr").toUpperCase() + " " + Number(paymentDoc.amount).toFixed(2);

    doc.text(formattedAmount, 450, 250, { width: 100, align: "right" });

    doc.moveTo(50, 280).lineTo(550, 280).strokeColor("#E5E7EB").stroke();

    doc
      .fontSize(14)
      .fillColor("#111827")
      .text("Total Paid:", 330, 310, { align: "right", width: 110 });
    doc.text(formattedAmount, 450, 310, { align: "right", width: 100 });

    doc
      .fontSize(9)
      .fillColor("#9CA3AF")
      .text(
        "Thank you for your prompt payment! If you have any questions regarding this statement, please reach out to support.",
        50,
        680,
        { align: "center", width: 500 },
      );

    doc
      .fontSize(10)
      .fillColor("#6B7280")
      .text("Powered by ", 50, 715, { align: "center", continued: true });
    doc.fillColor("#4F46E5").text("Rently");

    doc.end();
  } catch (error) {
    next(error);
  }
};
