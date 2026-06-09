const RentPayment = require("../model/rentPayment.js");
const Tenant = require("../model/tenant.js");
const Room = require("../model/room.js");
const Mongoose = require("mongoose");

// Generate 12 months of rent records from move-in date
module.exports.generateRentRecords = async (req, res) => {
  const { tenantId } = req.body;

  try {
    const tenant = await Tenant.findById(tenantId);
    if (!tenant) {
      return res.status(404).json({
        success: false,
        data: "Tenant not found",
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

    // Generate 12 months of rent records
    for (let i = 0; i < 12; i++) {
      const rentMonth = new Date(moveInDate);
      rentMonth.setMonth(rentMonth.getMonth() + i);

      const month = rentMonth.getMonth() + 1; // getMonth() returns 0-11
      const year = rentMonth.getFullYear();

      // Set due date to the 1st of the month
      const dueDate = new Date(year, month - 1, 1);

      // Check if rent record already exists for this month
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

// Get all rent records for a tenant
module.exports.getTenantRentRecords = async (req, res) => {
  const { tenantId } = req.params;

  try {
    const rentRecords = await RentPayment.find({ tenantId }).sort({
      year: -1,
      month: -1,
    });

    if (!rentRecords) {
      return res.status(404).json({
        success: false,
        data: "No rent records found",
      });
    }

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

// Update rent payment status
module.exports.updateRentPaymentStatus = async (req, res) => {
  const { rentPaymentId } = req.params;
  const { status, amountPaid, paidDate, notes } = req.body;

  try {
    const rentPayment = await RentPayment.findByIdAndUpdate(
      rentPaymentId,
      {
        status,
        amountPaid,
        paidDate,
        notes,
      },
      { new: true },
    );

    if (!rentPayment) {
      return res.status(404).json({
        success: false,
        data: "Rent payment record not found",
      });
    }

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

// Send reminder (email/phone)
module.exports.sendReminder = async (req, res) => {
  const { rentPaymentId } = req.params;
  const { method } = req.body; // "email" or "phone"

  try {
    const rentPayment =
      await RentPayment.findById(rentPaymentId).populate("tenantId");

    if (!rentPayment) {
      return res.status(404).json({
        success: false,
        data: "Rent payment record not found",
      });
    }

    const tenant = rentPayment.tenantId;
    const monthName = new Date(
      rentPayment.year,
      rentPayment.month - 1,
    ).toLocaleString("default", { month: "long" });
    const reminderMessage = `Dear ${tenant.firstName}, this is a reminder that your rent of $${rentPayment.rentAmount} for ${monthName} ${rentPayment.year} is due.`;

    // TODO: Integrate with email service (Nodemailer, SendGrid, etc.)
    // TODO: Integrate with SMS service (Twilio, etc.)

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

// controllers/rentController.js

module.exports.getAllRentRecords = async (req, res) => {
  try {
    const records = await RentPayment.find()
      .populate("tenantId", "firstName lastName")
      .populate("roomId", "roomNumber")
      .populate("houseId", "name");

    res.status(200).json({ success: true, data: records });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch rent records" });
  }
};

// Get rent statistics for a house or tenant
module.exports.getRentStatistics = async (req, res) => {
  const { tenantId, houseId } = req.params;

  try {
    let filter = {};
    if (tenantId) filter.tenantId = new Mongoose.Types.ObjectId(tenantId);
    if (houseId) filter.houseId = new Mongoose.Types.ObjectId(houseId);

    const rentRecords = await RentPayment.find(filter);

    const statistics = {
      totalRent: rentRecords.reduce(
        (sum, record) => sum + record.rentAmount,
        0,
      ),
      totalPaid: rentRecords.reduce(
        (sum, record) => sum + record.amountPaid,
        0,
      ),
      totalPending: rentRecords.reduce(
        (sum, record) => sum + (record.rentAmount - record.amountPaid),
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
