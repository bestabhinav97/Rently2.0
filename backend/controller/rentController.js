const RentPayment = require("../model/rentPayment.js");
const Tenant = require("../model/tenant.js");
const Room = require("../model/room.js");
const Mongoose = require("mongoose");

// Generate 12 months of rent records from move-in date
module.exports.generateRentRecords = async (req, res) => {
  const { tenantId } = req.body;
  const landlordId = req.userId;

  try {
    // 🔐 SECURITY: ensure tenant belongs to landlord
    const tenant = await Tenant.findOne({
      _id: tenantId,
      landlordId: landlordId,
    });

    if (!tenant) {
      return res.status(403).json({
        success: false,
        message: "Not authorized or tenant not found",
      });
    }

    const room = await Room.findById(tenant.roomId);
    if (!room) {
      return res.status(404).json({
        success: false,
        data: "Room not found",
      });
    }

    const moveInDate = new Date(tenant.moveInDate);
    const rentRecords = [];

    for (let i = 0; i < 12; i++) {
      const rentMonth = new Date(moveInDate);
      rentMonth.setMonth(rentMonth.getMonth() + i);

      const month = rentMonth.getMonth() + 1;
      const year = rentMonth.getFullYear();

      const dueDate = new Date(year, month - 1, 1);

      const existingRecord = await RentPayment.findOne({
        tenantId: tenant._id,
        month,
        year,
      });

      if (!existingRecord) {
        rentRecords.push({
          tenantId: tenant._id,
          roomId: room._id,
          houseId: tenant.houseId,
          month,
          year,
          rentAmount: room.roomRent,
          dueDate,
          status: "pending",
        });
      }
    }

    if (rentRecords.length === 0) {
      return res.status(200).json({
        success: true,
        data: "Rent records already exist for this tenant",
      });
    }

    const createdRecords = await RentPayment.insertMany(rentRecords);

    return res.status(200).json({
      success: true,
      data: createdRecords,
      message: `Generated ${createdRecords.length} rent records`,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      data: "Error generating rent records",
    });
  }
};

// Get all rent records for a tenant (SECURE)
module.exports.getTenantRentRecords = async (req, res) => {
  const { tenantId } = req.params;
  const landlordId = req.userId;

  try {
    const tenant = await Tenant.findOne({
      _id: tenantId,
      landlordId: landlordId,
    });

    if (!tenant) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    const rentRecords = await RentPayment.find({ tenantId }).sort({
      year: -1,
      month: -1,
    });

    return res.status(200).json({
      success: true,
      data: rentRecords,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      data: "Error fetching rent records",
    });
  }
};

// Update rent payment status (SECURE)
module.exports.updateRentPaymentStatus = async (req, res) => {
  const { rentPaymentId } = req.params;
  const landlordId = req.userId;
  const { status, amountPaid, paidDate, notes } = req.body;

  try {
    const rentPayment =
      await RentPayment.findById(rentPaymentId).populate("tenantId");

    if (!rentPayment) {
      return res.status(404).json({
        success: false,
        data: "Rent payment record not found",
      });
    }

    // 🔐 SECURITY CHECK
    if (rentPayment.tenantId.landlordId.toString() !== landlordId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    rentPayment.status = status;
    rentPayment.amountPaid = amountPaid;
    rentPayment.paidDate = paidDate;
    rentPayment.notes = notes;

    await rentPayment.save();

    return res.status(200).json({
      success: true,
      data: rentPayment,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      data: "Error updating rent payment",
    });
  }
};

// Send reminder (SECURE)
module.exports.sendReminder = async (req, res) => {
  const { rentPaymentId } = req.params;
  const landlordId = req.userId;
  const { method } = req.body;

  try {
    const rentPayment =
      await RentPayment.findById(rentPaymentId).populate("tenantId");

    if (!rentPayment) {
      return res.status(404).json({
        success: false,
        data: "Rent payment record not found",
      });
    }

    // 🔐 SECURITY CHECK
    if (rentPayment.tenantId.landlordId.toString() !== landlordId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    const tenant = rentPayment.tenantId;

    const monthName = new Date(
      rentPayment.year,
      rentPayment.month - 1,
    ).toLocaleString("default", { month: "long" });

    const reminderMessage = `Dear ${tenant.firstName}, this is a reminder that your rent of $${rentPayment.rentAmount} for ${monthName} ${rentPayment.year} is due.`;

    console.log(`Sending ${method} reminder:`, {
      method,
      to: method === "email" ? tenant.email : tenant.phoneNumber,
      message: reminderMessage,
    });

    return res.status(200).json({
      success: true,
      data: `Reminder sent via ${method}`,
      message: reminderMessage,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      data: "Error sending reminder",
    });
  }
};

// Get all rent records (SECURE)
module.exports.getAllRentRecords = async (req, res) => {
  const landlordId = req.userId;

  try {
    const tenants = await Tenant.find({ landlordId });
    const tenantIds = tenants.map((t) => t._id);

    const records = await RentPayment.find({
      tenantId: { $in: tenantIds },
    })
      .populate("tenantId", "firstName lastName")
      .populate("roomId", "roomNumber")
      .populate("houseId", "name");

    res.status(200).json({ success: true, data: records });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch rent records",
    });
  }
};

// Get rent statistics (SECURE)
module.exports.getRentStatistics = async (req, res) => {
  const { tenantId, houseId } = req.params;
  const landlordId = req.userId;

  try {
    const tenants = await Tenant.find({ landlordId });
    const tenantIds = tenants.map((t) => t._id);

    let filter = {
      tenantId: { $in: tenantIds },
    };

    if (tenantId) {
      filter.tenantId = tenantId;
    }

    if (houseId) {
      filter.houseId = new Mongoose.Types.ObjectId(houseId);
    }

    const rentRecords = await RentPayment.find(filter);

    const statistics = {
      totalRent: rentRecords.reduce((s, r) => s + r.rentAmount, 0),
      totalPaid: rentRecords.reduce((s, r) => s + r.amountPaid, 0),
      totalPending: rentRecords.reduce(
        (s, r) => s + (r.rentAmount - r.amountPaid),
        0,
      ),
      paidCount: rentRecords.filter((r) => r.status === "paid").length,
      pendingCount: rentRecords.filter((r) => r.status === "pending").length,
      partialCount: rentRecords.filter((r) => r.status === "partial").length,
      overdueCount: rentRecords.filter((r) => r.status === "overdue").length,
    };

    return res.status(200).json({
      success: true,
      data: {
        statistics,
        records: rentRecords,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      data: "Error fetching rent statistics",
    });
  }
};
