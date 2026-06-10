// DEPENDENCIES
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const errorHandler = require("./middlewear/globalErrorMiddlewear");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");

// IMPORT ROUTE
const authRoute = require("./route/authRoute");
const houseRotue = require("./route/houseRoute");
const userRoute = require("./route/userRoute");
const tenantRoute = require("./route/tenantRoute");
const rentRoute = require("./route/rentRoute");
const tenantPortalRouter = require("./route/tenantPortalRoute");

// INITIALZE APP
const app = express();

//ENV Variable
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URL;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

//MIDDLE WEAR
app.use(express.json());
// During local development allow the request origin dynamically to avoid dev port mismatches.
// In production keep a strict origin from CLIENT_ORIGIN.
const corsOptions =
  process.env.NODE_ENV !== "production"
    ? { origin: true, credentials: true }
    : { origin: CLIENT_ORIGIN, credentials: true };
app.use(cors(corsOptions));
app.use(cookieParser());

//ROUTES
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/auth", authRoute);
app.use("/house", houseRotue);
app.use("/users", userRoute);
app.use("/tenant", tenantRoute);
app.use("/rent", rentRoute);
app.use("/portal", tenantPortalRouter);

// INITIALIZE APP
app.use(errorHandler);
mongoose
  .connect(MONGO_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`CONNECTED AND RUNNING AT http://localhost:${PORT}`);
    });
  })
  .catch((err) => console.error("DB connection error:", err));
