require("dotenv").config({ path: require("node:path").join(__dirname, "../.env") });
const { randomBytes } = require("node:crypto");
const { readFileSync } = require("node:fs");
const mongoose = require("mongoose");
const User = require("../model/user");
const House = require("../model/house");
const Room = require("../model/room");
const Tenant = require("../model/tenant");
const Rent = require("../model/rentPayment");
const Payment = require("../model/payment");
const Maintenance = require("../model/maintenanceRequest");
const { emails } = require("./demoAccounts");
const { mongoOptions } = require("./deploymentConfig");
const { validPassword } = require("./passwordPolicy");
const { effectiveStatus } = require("./rentSchedule");

const properties = [
  {
    name: "Jacaranda Court", address: "12 Jacaranda Lane, Indiranagar, Bengaluru", type: "apartment",
    rooms: [
      { number: "2A", rent: 18500, notes: "Sunny corner room with a balcony.", occupant: ["Mira", "Rao"] },
      { number: "2B", rent: 17200, notes: "Furnished room facing the courtyard.", occupant: ["Ishaan", "Mehta"] },
      { number: "3A", rent: 19800, notes: "Top-floor room available for viewing." },
    ],
  },
  {
    name: "Cedar Grove Flats", address: "8 Cedar Grove, HSR Layout, Bengaluru", type: "apartment",
    rooms: [
      { number: "1A", rent: 16000, notes: "Ground-floor room with garden access.", occupant: ["Anika", "Shah"] },
      { number: "1B", rent: 16500, notes: "Quiet room beside the garden." },
    ],
  },
  {
    name: "Blue Veranda House", address: "24 Blue Veranda Road, Jayanagar, Bengaluru", type: "house",
    rooms: [
      { number: "MAIN", rent: 28500, notes: "Detached house with a covered veranda.", occupant: ["Dev", "Kapoor"] },
    ],
  },
];

const requests = [
  {
    title: "Kitchen tap dripping", description: "The cold tap drips after it is turned off.",
    category: "plumbing", priority: "normal", status: "in-progress",
    reply: "A plumber is booked. I’ll share the arrival window once it’s confirmed.",
  },
  {
    title: "Balcony light flickers", description: "The balcony light flickers for several minutes after switching on.",
    category: "electrical", priority: "normal", status: "open",
  },
  {
    title: "Bathroom extractor fan", description: "The fan stopped running after the wall switch was turned on.",
    category: "appliance", priority: "low", status: "resolved",
    reply: "The electrician replaced the fan switch and tested the fan.",
  },
];

async function seed(passwords, now = new Date()) {
  const date = (offset, day) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, day));
  const daysAgo = (days) => new Date(now.getTime() - days * 86400000);
  return mongoose.connection.transaction(async () => {
    const existing = await User.find({ email: { $in: Object.values(emails) } });
    if (existing.length) {
      if (existing.length === 2 && existing.every(user => user.isDemo && emails[user.role] === user.email)) return false;
      throw new Error("Demo email conflict. No existing records were changed.");
    }

    const landlord = await User.create({
      firstName: "Tara", lastName: "Sen", email: emails.landlord, password: passwords.landlord,
      role: "landlord", isDemo: true, needsTutorial: false,
    });
    const demoTenant = await User.create({
      firstName: "Mira", lastName: "Rao", email: emails.tenant, password: passwords.tenant,
      role: "tenant", isDemo: true, needsTutorial: false,
    });
    let occupantIndex = 0;
    for (const { rooms, ...property } of properties) {
      const house = await House.create({ ...property, landlordId: landlord._id });
      for (const { number, rent, notes, occupant } of rooms) {
        const room = await Room.create({
          houseId: house._id, roomNumber: number, roomRent: rent, roomNotes: notes,
          roomStatus: occupant ? "occupied" : "vacant",
        });
        if (!occupant) continue;

        const [firstName, lastName] = occupant;
        const linked = occupantIndex === 0;
        const tenant = await Tenant.create({
          landlordId: landlord._id, houseId: house._id, roomId: room._id,
          tenantUserId: linked ? demoTenant._id : null,
          firstName, lastName, email: linked ? demoTenant.email : `${firstName.toLowerCase()}@demo.rently.example`,
          phoneNumber: `+1202555010${occupantIndex}`, dob: new Date(Date.UTC(1993 + occupantIndex, 4, 17)),
          moveInDate: date(-4, 1), livingWith: linked ? ["Leena Rao"] : [],
          inviteToken: randomBytes(12).toString("hex").toUpperCase(),
        });
        room.tenantId = tenant._id;
        await room.save();

        const snapshot = {
          houseName: house.name, houseAddress: house.address, roomNumber: number,
          tenantName: occupant.join(" "),
        };
        for (let offset = -4; offset <= 2; offset++) {
          const dueDate = date(offset, 1);
          const amountPaid = offset < -1 || (offset === -1 && occupantIndex !== 1) || (offset === 0 && occupantIndex === 2)
            ? rent : offset === 0 && linked ? 8000 : 0;
          const paidDate = amountPaid ? dueDate : null;
          const bill = await Rent.create({
            tenantId: tenant._id, roomId: room._id, houseId: house._id,
            month: dueDate.getUTCMonth() + 1, year: dueDate.getUTCFullYear(),
            rentAmount: rent, dueDate, amountPaid, paidDate,
            status: effectiveStatus({ amountPaid, rentAmount: rent, dueDate }, now),
          });
          if (paidDate) {
            await Payment.create({
              landlordId: landlord._id, tenantId: tenant._id, roomId: room._id, houseId: house._id,
              rentPaymentId: bill._id, amount: amountPaid, paidAt: paidDate,
              method: "manual", status: "succeeded", snapshot,
              // Older deployments require a unique value here even for manual payments.
              stripeSessionId: `demo_manual_${bill._id}`,
            });
          }
        }

        if (linked) {
          for (const [index, { reply, ...request }] of requests.entries()) {
            const createdAt = daysAgo(2 + index * 6);
            const updatedAt = reply ? daysAgo(1 + index * 6) : createdAt;
            await Maintenance.create({
              ...request, landlordId: landlord._id, tenantUserId: demoTenant._id,
              tenantId: tenant._id, houseId: house._id, roomId: room._id, snapshot,
              createdAt, updatedAt, resolvedAt: request.status === "resolved" ? updatedAt : null,
              updates: reply ? [{ kind: "comment", authorName: "Tara Sen", authorRole: "landlord", body: reply, createdAt: updatedAt }] : [],
            });
          }
        }
        occupantIndex++;
      }
    }
    return true;
  });
}

if (require.main === module) {
  (async () => {
    const passwords = JSON.parse(readFileSync(0, "utf8"));
    if (!passwords || !Object.keys(emails).every(role => validPassword(passwords[role]))) {
      throw new Error("Pass landlord and tenant passwords as JSON on standard input.");
    }
    if (!process.env.MONGO_URL) throw new Error("Set MONGO_URL before seeding.");
    mongoose.set("transactionAsyncLocalStorage", true);
    // The running API owns schema initialization. Seeding must leave existing indexes alone.
    await mongoose.connect(process.env.MONGO_URL, { ...mongoOptions(), autoIndex: false });
    const created = await seed(passwords);
    console.log(created ? "Recruiter demo seeded." : "Recruiter demo already exists.");
  })().catch(error => {
    console.error("Could not seed recruiter demo:", error.codeName || error.name);
    process.exitCode = 1;
  }).finally(() => mongoose.disconnect());
}

module.exports = seed;
