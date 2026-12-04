# Source inventory

Current working source snapshot; dependencies, binaries, environment secrets and generated files excluded.

## backend/app.js

52 lines.

- L2: `const express = require("express");`
- L3: `const mongoose = require("mongoose");`
- L4: `const cors = require("cors");`
- L5: `const cookieParser = require("cookie-parser");`
- L6: `const path = require("path");`

## backend/controller/authController.js

60 lines.

- L1: `const User = require("../model/user");`
- L2: `const Tenant = require("../model/tenant");`
- L3: `const mongoose = require("mongoose");`
- L4: `const validator = require("validator");`
- L5: `const { httpError } = require("../utils/errors");`
- L6: `const { cookieOptions, publicUser, sign } = require("../utils/session");`
- L7: `const { validPassword, message: passwordMessage } = require("../utils/passwordPolicy");`
- L9: `module.exports.registerPost = async (req, res, next) => {`
- L44: `module.exports.loginPost = async (req, res, next) => {`
- L55: `module.exports.authCheck = (req, res) => res.json({ success: true, data: publicUser(req.user) });`
- L56: `module.exports.logout = (req, res) => {`

## backend/controller/houseController.js

580 lines.

- L1: `const House = require("../model/house.js");`
- L2: `const Room = require("../model/room.js");`
- L3: `const mongoose = require("mongoose");`
- L4: `const Tenant = require("../model/tenant.js");`
- L5: `const path = require("path");`
- L6: `const fs = require("fs");`
- L7: `const Payment = require("../model/payment");`
- L8: `const { httpError } = require("../utils/errors");`
- L14: `module.exports.addHouse = async (req, res, next) => {`
- L58: `module.exports.getHouse = async (req, res, next) => {`
- L104: `module.exports.deleteHouse = async (req, res, next) => {`
- L167: `module.exports.updateHouse = async (req, res, next) => {`
- L216: `module.exports.addRoom = async (req, res, next) => {`
- L279: `module.exports.getRooms = async (req, res, next) => {`
- L306: `module.exports.getAllRooms = async (req, res, next) => {`
- L322: `module.exports.getRoomInfo = async (req, res, next) => {`
- L359: `module.exports.deleteRoom = async (req, res, next) => {`
- L404: `module.exports.updateRoom = async (req, res, next) => {`
- L487: `module.exports.uploadImages = async (req, res, next) => {`
- L545: `module.exports.deleteImage = async (req, res, next) => {`

## backend/controller/maintenanceController.js

126 lines.

- L1: `const mongoose = require("mongoose");`
- L2: `const Request = require("../model/maintenanceRequest");`
- L3: `const Tenant = require("../model/tenant");`
- L4: `const House = require("../model/house");`
- L5: `const Room = require("../model/room");`
- L6: `const { httpError } = require("../utils/errors");`
- L7: `const { scalar, option, paging, literalRegex } = require("../utils/listQuery");`
- L8: `const photos = require("../utils/maintenancePhotos");`
- L25: `module.exports.activeTenant = async (req, res, next) => {`
- L31: `module.exports.list = async (req, res, next) => {`
- L56: `module.exports.create = async (req, res, next) => {`
- L80: `module.exports.detail = async (req, res, next) => {`
- L87: `module.exports.status = async (req, res, next) => {`
- L102: `module.exports.comment = async (req, res, next) => {`
- L116: `module.exports.photo = async (req, res, next) => {`

## backend/controller/passwordResetController.js

56 lines.

- L1: `const { randomBytes, createHash } = require("node:crypto");`
- L2: `const bcrypt = require("bcrypt");`
- L3: `const validator = require("validator");`
- L4: `const User = require("../model/user");`
- L5: `const mail = require("../utils/resetEmail");`
- L6: `const { cookieOptions } = require("../utils/session");`
- L7: `const { validPassword, message } = require("../utils/passwordPolicy");`
- L8: `const { httpError } = require("../utils/errors");`
- L15: `exports.requestReset = async (req, res, next) => {`
- L34: `exports.validateReset = async (req, res, next) => {`
- L40: `exports.resetPassword = async (req, res, next) => {`

## backend/controller/paymentController.js

107 lines.

- L1: `const mongoose = require("mongoose");`
- L2: `const Rent = require("../model/rentPayment");`
- L3: `const Payment = require("../model/payment");`
- L4: `const User = require("../model/user");`
- L5: `const getStripe = require("../utils/stripe");`
- L6: `const fulfill = require("../utils/fulfillPayment");`
- L7: `const { httpError } = require("../utils/errors");`
- L16: `module.exports.payRent = async(req,res,next) => {`
- L67: `module.exports.getCheckoutStatus = async(req,res,next) => {`
- L79: `module.exports.cancelCheckout = async(req,res,next) => {`
- L89: `module.exports.handleStripeWebhook = async(req,res,next) => {`

## backend/controller/rentController.js

118 lines.

- L1: `const mongoose = require("mongoose");`
- L2: `const Rent = require("../model/rentPayment");`
- L3: `const Tenant = require("../model/tenant");`
- L4: `const Room = require("../model/room");`
- L5: `const House = require("../model/house");`
- L6: `const Payment = require("../model/payment");`
- L7: `const { httpError } = require("../utils/errors");`
- L8: `const { generate, serializeRent, effectiveStatus } = require("../utils/rentSchedule");`
- L21: `module.exports.generateRentRecords = async(req,res,next) => {`
- L30: `module.exports.getTenantRentRecords=async(req,res,next)=>{`
- L37: `module.exports.updateRentPaymentStatus=async(req,res,next)=>{`
- L75: `module.exports.sendReminder=async(req,res,next)=>{`
- L90: `module.exports.getAllRentRecords=async(req,res,next)=>{`
- L98: `module.exports.getRentStatistics=async(req,res,next)=>{`

## backend/controller/roomDocumentController.js

77 lines.

- L1: `const fs = require("node:fs/promises");`
- L2: `const path = require("node:path");`
- L3: `const { randomUUID } = require("node:crypto");`
- L4: `const mongoose = require("mongoose");`
- L5: `const multer = require("multer");`
- L6: `const Room = require("../model/room");`
- L7: `const House = require("../model/house");`
- L8: `const { httpError } = require("../utils/errors");`
- L9: `const documents = require("../utils/roomDocuments");`
- L16: `exports.authorize = async (req, res, next) => {`
- L23: `exports.parseUpload = (req, res, next) => upload(req, res, error => {`
- L27: `exports.list = async (req, res, next) => {`
- L31: `exports.upload = async (req, res, next) => {`
- L54: `exports.read = async (req, res, next) => {`
- L66: `exports.remove = async (req, res, next) => {`

## backend/controller/tenantContoller.js

92 lines.

- L1: `const Tenant = require("../model/tenant");`
- L2: `const Room = require("../model/room");`
- L3: `const House = require("../model/house");`
- L4: `const mongoose = require("mongoose");`
- L5: `const { randomBytes } = require("node:crypto");`
- L6: `const { httpError } = require("../utils/errors");`
- L7: `const { generate } = require("../utils/rentSchedule");`
- L13: `module.exports.createTenant = async (req, res, next) => {`
- L45: `module.exports.deleteTenant = async (req, res, next) => {`
- L57: `module.exports.getTenantById = async (req, res, next) => {`
- L60: `module.exports.getTenantsByHouseId = async (req,res,next) => {`
- L67: `module.exports.getAllTenants = async (req,res,next) => {`
- L73: `module.exports.addLivingWith = async (req,res,next) => {`
- L84: `module.exports.removeLivingWith = async (req,res,next) => {`

## backend/controller/TenantPortalController.js

58 lines.

- L1: `const Tenant = require("../model/tenant.js");`
- L2: `const Room = require("../model/room.js");`
- L3: `const House = require("../model/house.js");`
- L4: `const { serializeRent } = require("../utils/rentSchedule");`
- L5: `const Rent = require("../model/rentPayment.js");`
- L7: `module.exports.getTenantResidentInfo = async (req, res, next) => {`
- L45: `module.exports.claimInvite = async (req,res,next) => {`

## backend/controller/userController.js

406 lines.

- L1: `const payment = require("../model/payment");`
- L2: `const Tenant = require("../model/tenant");`
- L3: `const User = require("../model/user");`
- L4: `const bcrypt = require("bcrypt");`
- L5: `const getStripe = require("../utils/stripe");`
- L6: `const { httpError } = require("../utils/errors");`
- L7: `const { publicUser, sign, cookieOptions } = require("../utils/session");`
- L8: `const { validPassword, message: passwordMessage } = require("../utils/passwordPolicy");`
- L9: `const path = require("path");`
- L10: `const fs = require("fs");`
- L11: `const Mongoose = require("mongoose");`
- L12: `const PDFDocument = require("pdfkit");`
- L18: `module.exports.editUser = async (req, res, next) => {`
- L72: `module.exports.completeTutorial = async (req, res, next) => {`
- L101: `module.exports.createConnectLink = async (req, res, next) => {`
- L145: `module.exports.getMe = async(req,res,next) => {`
- L161: `module.exports.getStripeLoginLink = async (req, res, next) => {`
- L189: `module.exports.disconnectStripe = async (req, res, next) => {`
- L212: `module.exports.getRentHistory = async (req, res, next) => {`
- L265: `module.exports.generateInvoice = async (req, res, next) => {`

## backend/middlewear/authMiddlewear.js

20 lines.

- L1: `const User = require("../model/user");`
- L2: `const { verify } = require("../utils/session");`
- L3: `const { httpError } = require("../utils/errors");`
- L4: `module.exports.requireAuth = async (req, res, next) => {`
- L16: `module.exports.requireRole = (role) => (req, res, next) => {`

## backend/middlewear/authRateLimit.js

10 lines.



## backend/middlewear/globalErrorMiddlewear.js

26 lines.

- L1: `const multer = require("multer");`

## backend/middlewear/maintenanceLimit.js

15 lines.



## backend/middlewear/passwordResetLimit.js

23 lines.

- L1: `const { createHash } = require("node:crypto");`

## backend/middlewear/uploadMiddlewear.js

19 lines.

- L1: `const multer = require("multer");`
- L2: `const path = require("path");`
- L3: `const fs = require("fs");`
- L4: `const { randomUUID } = require("crypto");`

## backend/middlewear/validateRequest.js

14 lines.

- L1: `const mongoose = require("mongoose");`
- L2: `const { httpError } = require("../utils/errors");`

## backend/model/house.js

56 lines.

- L1: `const mongo = require("mongoose");`

## backend/model/maintenanceRequest.js

19 lines.

- L1: `const mongoose = require("mongoose");`

## backend/model/payment.js

23 lines.

- L1: `const mongoose = require("mongoose");`

## backend/model/rentPayment.js

82 lines.

- L1: `const mongoose = require("mongoose");`

## backend/model/room.js

79 lines.

- L1: `const mongoose = require("mongoose");`

## backend/model/tenant.js

80 lines.

- L1: `const mongo = require("mongoose");`

## backend/model/user.js

77 lines.

- L1: `const mongoose = require("mongoose");`
- L2: `const validator = require("validator");`
- L3: `const bcrypt = require("bcrypt");`

## backend/package.json

33 lines.



## backend/route/authRoute.js

16 lines.

- L2: `const express = require("express");`
- L4: `const authController = require("../controller/authController.js");`
- L10: `const reset = require("../controller/passwordResetController");`

## backend/route/houseRoute.js

45 lines.

- L2: `const express = require("express");`
- L4: `const houseController = require("../controller/houseController.js");`
- L5: `const authMiddlewear = require("../middlewear/authMiddlewear.js");`
- L6: `const upload = require("../middlewear/uploadMiddlewear.js");`
- L7: `const roomDocuments = require("../controller/roomDocumentController");`

## backend/route/maintenanceRoute.js

17 lines.

- L1: `const router = require("express").Router();`
- L2: `const multer = require("multer");`
- L3: `const { requireAuth, requireRole } = require("../middlewear/authMiddlewear");`
- L4: `const validate = require("../middlewear/validateRequest");`
- L5: `const controller = require("../controller/maintenanceController");`

## backend/route/paymentRoute.js

8 lines.

- L1: `const router=require("express").Router();`
- L2: `const auth=require("../middlewear/authMiddlewear"), c=require("../controller/paymentController");`

## backend/route/rentRoute.js

32 lines.

- L1: `const express = require("express");`
- L2: `const rentController = require("../controller/rentController.js");`
- L3: `const authMiddlewear = require("../middlewear/authMiddlewear.js");`

## backend/route/tenantPortalRoute.js

16 lines.

- L1: `const express = require("express");`
- L2: `const authMiddlewear = require("../middlewear/authMiddlewear");`
- L3: `const tenantPortalController = require("../controller/TenantPortalController");`

## backend/route/tenantRoute.js

26 lines.

- L1: `const express = require("express");`
- L3: `const tenantController = require("../controller/tenantContoller.js");`
- L4: `const authMiddlewear = require("../middlewear/authMiddlewear.js");`

## backend/route/userRoute.js

23 lines.

- L1: `const express = require("express");`
- L3: `const authMiddlewear = require("../middlewear/authMiddlewear");`
- L4: `const userController = require("../controller/userController");`

## backend/test/e2e-server.js

7 lines.

- L1: `const { start } = require("./harness");`

## backend/test/harness.js

97 lines.

- L1: `const { MongoMemoryReplSet } = require("mongodb-memory-server");`
- L2: `const mongoose = require("mongoose");`
- L3: `const express = require("express");`
- L4: `const { createHmac, timingSafeEqual } = require("node:crypto");`

## backend/test/journeys.test.js

453 lines.

- L1: `const { test, before, after } = require("node:test");`
- L2: `const assert = require("node:assert/strict");`
- L3: `const mongoose = require("mongoose");`
- L4: `const { createHmac } = require("node:crypto");`
- L5: `const { start } = require("./harness");`
- L6: `const { effectiveStatus, generate } = require("../utils/rentSchedule");`

## backend/utils/archiveTenant.js

18 lines.

- L1: `const Tenant = require("../model/tenant");`
- L2: `const Room = require("../model/room");`
- L3: `const House = require("../model/house");`
- L4: `const Payment = require("../model/payment");`
- L5: `const Rent = require("../model/rentPayment");`
- L6: `const { httpError } = require("./errors");`

## backend/utils/errors.js

3 lines.

- L1: `module.exports.httpError = (statusCode, message) =>`

## backend/utils/fulfillPayment.js

30 lines.

- L1: `const mongoose = require("mongoose");`
- L2: `const Payment = require("../model/payment");`
- L3: `const Rent = require("../model/rentPayment");`
- L4: `const { httpError } = require("./errors");`

## backend/utils/landlordRentHistory.js

62 lines.

- L1: `const mongoose = require("mongoose");`
- L2: `const Payment = require("../model/payment");`
- L3: `const House = require("../model/house");`
- L4: `const Tenant = require("../model/tenant");`
- L5: `const Rent = require("../model/rentPayment");`
- L6: `const Room = require("../model/room");`
- L7: `const { scalar, option, paging, literalRegex } = require("./listQuery");`
- L8: `const { httpError } = require("./errors");`

## backend/utils/listQuery.js

22 lines.

- L1: `const { httpError } = require("./errors");`

## backend/utils/maintenancePhotos.js

37 lines.

- L1: `const path = require("node:path");`
- L2: `const fs = require("node:fs/promises");`
- L3: `const { randomUUID } = require("node:crypto");`
- L4: `const { httpError } = require("./errors");`
- L5: `const { validateFile } = require("./roomDocuments");`

## backend/utils/migrateTenantStatus.js

16 lines.

- L1: `const Tenant = require("../model/tenant");`

## backend/utils/passwordPolicy.js

6 lines.



## backend/utils/rentSchedule.js

40 lines.

- L1: `const Rent = require("../model/rentPayment");`
- L2: `const { httpError } = require("./errors");`

## backend/utils/resetEmail.js

34 lines.

- L1: `const nodemailer = require("nodemailer");`
- L2: `const { httpError } = require("./errors");`

## backend/utils/roomDocuments.js

35 lines.

- L1: `const fs = require("node:fs/promises");`
- L2: `const path = require("node:path");`
- L3: `const { httpError } = require("./errors");`

## backend/utils/session.js

28 lines.

- L1: `const jwt = require("jsonwebtoken");`
- L2: `const { randomBytes } = require("node:crypto");`
- L3: `const { httpError } = require("./errors");`

## backend/utils/stripe.js

8 lines.

- L1: `const { httpError } = require("./errors");`

## frontend/e2e/journey.spec.js

389 lines.

- L1: `import { createRequire } from "node:module";`
- L2: `import { readFile } from "node:fs/promises";`
- L3: `import { test, expect } from "@playwright/test";`

## frontend/eslint.config.js

23 lines.

- L1: `import js from '@eslint/js'`
- L2: `import globals from 'globals'`
- L3: `import reactHooks from 'eslint-plugin-react-hooks'`
- L4: `import reactRefresh from 'eslint-plugin-react-refresh'`
- L5: `import { defineConfig, globalIgnores } from 'eslint/config'`
- L7: `export default defineConfig([`

## frontend/index.html

19 lines.



## frontend/package.json

41 lines.



## frontend/playwright.config.js

10 lines.

- L1: `import { defineConfig } from "@playwright/test";`
- L2: `export default defineConfig({`

## frontend/README.md

4 lines.



## frontend/scripts/copy-pdf-assets.js

11 lines.

- L1: `import { cp, mkdir } from "node:fs/promises";`

## frontend/src/api/auth.js

11 lines.

- L1: `import { request, json } from "./client";`
- L2: `export default {`

## frontend/src/api/client.js

19 lines.

- L1: `export const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://localhost:3000").replace(/\/$/, "");`
- L18: `export const json = (method, body) => ({ method, ...(body !== undefined && { body: JSON.stringify(body) }) });`

## frontend/src/api/houseApi.js

14 lines.

- L1: `import { request, json } from "./client";`
- L2: `export default {`

## frontend/src/api/rentApi.js

11 lines.

- L1: `import { request, json } from "./client";`
- L2: `export default {`

## frontend/src/api/roomDocumentApi.js

20 lines.

- L1: `import { API_BASE, request, json } from "./client";`
- L3: `export default {`

## frontend/src/api/tenantApi.js

10 lines.

- L1: `import { request, json } from "./client";`
- L2: `export default {`

## frontend/src/api/userApi.js

9 lines.

- L1: `import { request, json } from "./client";`
- L2: `export default {`

## frontend/src/App.css

127 lines.



## frontend/src/App.jsx

63 lines.

- L1: `import { useContext } from "react";`
- L2: `import "./App.css";`
- L3: `import { Routes, Route, Navigate } from "react-router-dom";`
- L4: `import { ToastContainer } from "react-toastify";`
- L5: `import Login from "./pages/login/Login";`
- L6: `import Register from "./pages/register/Register";`
- L7: `import ForgotPassword from "./pages/login/ForgotPassword";`
- L8: `import ResetPassword from "./pages/login/ResetPassword";`
- L9: `import Logout from "./pages/logout/Logout";`
- L10: `import Footer from "./components/footer/Footer";`
- L11: `import AuthProvider from "./context/AuthContext/AuthProvider";`
- L12: `import AuthContext from "./context/AuthContext/AuthContext";`
- L13: `import ProtectedRouteAuth from "./context/AuthContext/ProtectedRouteAuth";`
- L14: `import ProtectedLayout from "./components/global/ProtectedLayout";`
- L15: `import Settings from "./pages/setting/Settings";`
- L16: `import Dashboard from "./pages/Dashboard/Dashboard";`
- L17: `import Properties from "./pages/Properties/Properties";`
- L18: `import RoomManager from "./pages/RoomManager/RoomManager";`
- L19: `import RentManager from "./pages/RentManager/RentManager";`
- L20: `import TenantPage from "./pages/Tenant/TenantPage";`
- L21: `import DashBoardTenantPortal from "./pages/TenantPortalPages/Dashboard/DashBoardTenantPortal";`
- L22: `import RentHistoryPortal from "./pages/TenantPortalPages/RentHistoryPortal/RentHistoryPortal";`
- L23: `import CheckoutResult from "./pages/TenantPortalPages/CheckoutResult";`
- L24: `import Maintenance from "./pages/Maintenance/Maintenance";`
- L25: `import LandlordRentHistory from "./pages/RentHistory/LandlordRentHistory";`
- L62: `export default function App() { return <AuthProvider><AppRoutes /></AuthProvider>; }`

## frontend/src/components/auth/auth.css

71 lines.



## frontend/src/components/auth/AuthField.jsx

16 lines.

- L1: `import { useState } from "react";`
- L2: `import { Eye, EyeOff } from "lucide-react";`
- L3: `export default function AuthField({ id, label, type = "text", hint, error, ...props }) {`

## frontend/src/components/auth/AuthLayout.jsx

36 lines.

- L1: `import { Building2, FolderOpen, KeyRound, Wallet } from "lucide-react";`
- L2: `import { NavLink } from "react-router-dom";`
- L3: `import "./auth.css";`
- L4: `import Brand from "../global/Brand";`
- L5: `export default function AuthLayout({ children }) {`

## frontend/src/components/auth/AuthSubmit.jsx

5 lines.

- L1: `import { ArrowRight, LoaderCircle } from "lucide-react";`
- L2: `export default function AuthSubmit({ busy, children, loadingText }) {`

## frontend/src/components/auth/validation.js

4 lines.

- L1: `export const passwordHint = "8–72 characters with uppercase, lowercase, a number and a symbol.";`
- L2: `export const passwordValid = value => new TextEncoder().encode(value).length <= 72 && /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,72}$/.test(value);`
- L3: `export const emailValid = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());`

## frontend/src/components/Dashboard/DashboardHeader.jsx

29 lines.

- L28: `export default DashboardHeader;`

## frontend/src/components/Dashboard/RecentTenants.jsx

43 lines.

- L42: `export default RecentTenants;`

## frontend/src/components/Dashboard/RentOverview.jsx

73 lines.

- L1: `import { formatCurrency } from "../../utils/currency";`
- L72: `export default RentOverview;`

## frontend/src/components/Dashboard/RentStatusBreakdown.jsx

83 lines.

- L82: `export default RentStatusBreakdown;`

## frontend/src/components/Dashboard/StatsGrid.jsx

121 lines.

- L1: `import React, { useMemo } from "react";`
- L2: `import { formatCurrency } from "../../utils/currency";`
- L120: `export default React.memo(StatsGrid);`

## frontend/src/components/DashBoardTenantPortal/InfoSection.jsx

70 lines.

- L1: `import { formatCurrency } from "../../utils/currency";`
- L3: `export default function InfoSection({ room, tenant }) {`

## frontend/src/components/DashBoardTenantPortal/MovedOutNotice.jsx

12 lines.

- L1: `import { Link } from "react-router-dom";`
- L2: `export default function MovedOutNotice({ tenancy, showHistoryLink = false }) {`

## frontend/src/components/DashBoardTenantPortal/PortalHero.jsx

54 lines.

- L1: `import { getGreeting } from "../../utils/rentHelper";`
- L3: `export default function PortalHero({`

## frontend/src/components/DashBoardTenantPortal/RentCard.jsx

53 lines.

- L1: `import { formatCurrency } from "../../utils/currency";`
- L2: `import { MONTH_NAMES } from "../../utils/rentHelper";`
- L4: `import { useState } from "react";`
- L6: `export default function RentCard({ record, highlight, onPay, busy }) {`

## frontend/src/components/DashBoardTenantPortal/RentSection.jsx

62 lines.

- L1: `import RentCard from "./RentCard";`
- L2: `import { classifyRent } from "../../utils/rentHelper";`
- L4: `export default function RentSection({ rents, onPay, busy }) {`

## frontend/src/components/editHouseModal/EditHouseDetails.css

11 lines.



## frontend/src/components/editHouseModal/EditHouseDetails.jsx

41 lines.

- L1: `import { useState } from "react";`
- L2: `import { Building2, House, Pencil, SlidersHorizontal, Check, X } from "lucide-react";`
- L3: `import { toast } from "react-toastify";`
- L4: `import houseApi from "../../api/houseApi";`
- L5: `import "./EditHouseDetails.css";`
- L7: `export default function EditHouseDetails({ houseDetails, editHouseField }) {`

## frontend/src/components/editHouseModal/EditHouseModal.css

13 lines.



## frontend/src/components/editHouseModal/EditHouseModal.jsx

43 lines.

- L1: `import EditHouseDetails from "./EditHouseDetails";`
- L2: `import EditRoom from "../editRoom/EditRoom";`
- L3: `import HouseImages from "./HouseImages";`
- L4: `import "./EditHouseModal.css";`
- L5: `import { Building2, House, MapPin, Image } from "lucide-react";`
- L42: `export default EditHouseModal;`

## frontend/src/components/editHouseModal/HouseImages.css

9 lines.



## frontend/src/components/editHouseModal/HouseImages.jsx

44 lines.

- L1: `import { useRef, useState, useEffect } from "react";`
- L2: `import { toast } from "react-toastify";`
- L3: `import { API_BASE, request, json } from "../../api/client";`
- L4: `import "./HouseImages.css";`
- L5: `import { Camera } from "lucide-react";`
- L6: `export default function HouseImages({ houseId, images = [], setImages }) {`

## frontend/src/components/editRoom/AddRoomModal.css

65 lines.



## frontend/src/components/editRoom/AddRoomModal.jsx

94 lines.

- L1: `import "./AddRoomModal.css";`
- L2: `import { useState } from "react";`
- L3: `import { toast } from "react-toastify";`
- L4: `import houseApi from "../../api/houseApi";`
- L93: `export default AddRoomModal;`

## frontend/src/components/editRoom/editRoom.css

3 lines.



## frontend/src/components/editRoom/EditRoom.jsx

19 lines.

- L1: `import "./editRoom.css";`
- L2: `import RoomList from "./RoomList";`
- L3: `import EditRoomOption from "./EditRoomOption";`
- L18: `export default EditRoom;`

## frontend/src/components/editRoom/EditRoomOption.jsx

59 lines.

- L1: `import "./editRoomOptions.css";`
- L2: `import AddRoomModal from "./AddRoomModal";`
- L3: `import { useState } from "react";`
- L4: `import Modal from "../global/Modal";`
- L58: `export default EditRoomOption;`

## frontend/src/components/editRoom/editRoomOptions.css

5 lines.



## frontend/src/components/editRoom/RoomCard.css

7 lines.



## frontend/src/components/editRoom/RoomCard.jsx

14 lines.

- L1: `import "./RoomCard.css";`
- L2: `import { DoorOpen, ArrowUpRight } from "lucide-react";`
- L3: `import { useNavigate } from "react-router-dom";`
- L4: `import { formatCurrency } from "../../utils/currency";`
- L5: `export default function RoomCard({ room, houseDetails }) {`

## frontend/src/components/editRoom/roomList.css

3 lines.



## frontend/src/components/editRoom/RoomList.jsx

19 lines.

- L1: `import RoomCard from "./RoomCard";`
- L2: `import "./roomList.css";`
- L18: `export default RoomList;`

## frontend/src/components/footer/footer.css

97 lines.



## frontend/src/components/footer/Footer.jsx

3 lines.

- L1: `import "./footer.css";`
- L2: `export default function Footer() { return <footer className="footer"><div className="footer-bottom"><p>&copy; {new Date().getFullYear()} Rently - Rental management made simple</p></div></footer>; }`

## frontend/src/components/global/AppTour.jsx

166 lines.

- L1: `import { API_BASE } from "../../api/client";`
- L55: `import { useEffect, useRef } from "react";`
- L56: `import Joyride from "react-joyride";`
- L57: `import { useNavigate, useLocation } from "react-router-dom";`
- L59: `export default function AppTour({`

## frontend/src/components/global/Brand.jsx

6 lines.

- L1: `import { Link } from "react-router-dom";`
- L2: `import { Building2 } from "lucide-react";`
- L3: `export default function Brand({ to = "/login", className = "" }) {`

## frontend/src/components/global/button.css

36 lines.



## frontend/src/components/global/Button.jsx

20 lines.

- L1: `import "./button.css";`
- L2: `export default function Button({`

## frontend/src/components/global/ErrorBoundary.jsx

27 lines.

- L1: `import React from "react";`
- L26: `export default ErrorBoundary;`

## frontend/src/components/global/LedgerPagination.jsx

5 lines.

- L1: `export default function LedgerPagination({ pagination, onPage, loading }) {`

## frontend/src/components/global/Modal.css

90 lines.



## frontend/src/components/global/Modal.jsx

44 lines.

- L1: `import { useEffect, useRef, useId } from "react";`
- L2: `import { createPortal } from "react-dom";`
- L3: `import "./Modal.css";`
- L5: `export default function Modal({ isOpen, onClose, title, subtitle, className = "", children }) {`

## frontend/src/components/global/ProtectedLayout.css

12 lines.



## frontend/src/components/global/ProtectedLayout.jsx

58 lines.

- L1: `import { Outlet } from "react-router-dom";`
- L2: `import Header from "../header/header";`
- L3: `import "./ProtectedLayout.css";`
- L4: `import AppTour from "./AppTour";`
- L5: `import ErrorBoundary from "./ErrorBoundary";`
- L6: `import { useState, useRef, useContext } from "react";`
- L7: `import AuthContext from "../../context/AuthContext/AuthContext";`
- L8: `import TenantPortalSidebar from "../../components/TenantPortalSidebar/TenantPortalSidebar";`
- L57: `export default ProtectedLayout;`

## frontend/src/components/header/header.css

222 lines.



## frontend/src/components/header/header.jsx

20 lines.

- L1: `import { NavLink, useNavigate } from "react-router-dom";`
- L2: `import { LayoutDashboard, Users, Settings, Building, Receipt, Wrench } from "lucide-react";`
- L3: `import Brand from "../global/Brand";`
- L4: `import "./header.css";`
- L5: `export default function Header({ userData }) {`

## frontend/src/components/home/houseCard.css

18 lines.



## frontend/src/components/home/HouseCard.jsx

76 lines.

- L1: `import { API_BASE } from "../../api/client";`
- L2: `import { Building2, House, MapPin, ArrowUpRight, Trash2 } from "lucide-react";`
- L3: `import "./houseCard.css";`
- L4: `import houseApi from "../../api/houseApi";`
- L5: `import { toast } from "react-toastify";`
- L6: `import { useState, useEffect } from "react";`
- L7: `import { useNavigate, useParams } from "react-router-dom";`
- L8: `import Modal from "../global/Modal";`
- L9: `import EditHouseModal from "../editHouseModal/EditHouseModal";`
- L11: `export default function HouseCard({ houseId, houseDetails, deleteHouse, editHouseField }) {`

## frontend/src/components/home/HouseForm.jsx

2 lines.



## frontend/src/components/home/houseList.css

5 lines.



## frontend/src/components/home/HouseList.jsx

10 lines.

- L1: `import HouseCard from "./HouseCard";`
- L2: `import "./houseList.css";`
- L3: `export default function HouseList({ houses, deleteHouse, editHouseField }) {`

## frontend/src/components/login/LoginForm.jsx

42 lines.

- L1: `import { useState } from "react";`
- L2: `import { NavLink, useLocation, useNavigate } from "react-router-dom";`
- L3: `import auth from "../../api/auth";`
- L4: `import AuthField from "../auth/AuthField";`
- L5: `import AuthSubmit from "../auth/AuthSubmit";`
- L6: `import { emailValid } from "../auth/validation";`
- L7: `export default function LoginForm({ setUserData }) {`

## frontend/src/components/register/RegisterForm.jsx

52 lines.

- L1: `import { useState } from "react";`
- L2: `import { NavLink, useNavigate } from "react-router-dom";`
- L3: `import auth from "../../api/auth";`
- L4: `import AuthField from "../auth/AuthField";`
- L5: `import AuthSubmit from "../auth/AuthSubmit";`
- L6: `import { emailValid, passwordValid, passwordHint } from "../auth/validation";`
- L7: `export default function RegisterForm() {`

## frontend/src/components/RentHistoryPortal/formatters.js

26 lines.

- L1: `export const MONTH_NAMES = [`
- L16: `export function formatDate(dateLike) {`

## frontend/src/components/RentHistoryPortal/RentHistoryRow.jsx

242 lines.

- L1: `import { API_BASE, request, json } from "../../api/client";`
- L2: `import { useState } from "react";`
- L3: `import StatusBadge from "./StatusBadge";`
- L4: `import { MONTH_NAMES, formatDate } from "./formatters";`
- L5: `import { formatCurrency } from "../../utils/currency";`
- L241: `export default RentHistoryRow;`

## frontend/src/components/RentHistoryPortal/RentSummarCard.jsx

15 lines.

- L14: `export default RentSummaryCard;`

## frontend/src/components/RentHistoryPortal/StatusBadge.jsx

23 lines.

- L22: `export default StatusBadge;`

## frontend/src/components/RoomManager/AddTenantModal.css

149 lines.



## frontend/src/components/RoomManager/AddTenantModal.jsx

198 lines.

- L1: `import { useState } from "react";`
- L2: `import "./AddTenantModal.css";`
- L3: `import tenantApi from "../../api/tenantApi";`
- L4: `import { toast } from "react-toastify";`
- L197: `export default AddTenantModal;`

## frontend/src/components/RoomManager/LivingWIth.css

5 lines.



## frontend/src/components/RoomManager/LivingWith.jsx

110 lines.

- L1: `import { useState } from "react";`
- L2: `import "./LivingWIth.css";`
- L3: `import { Users } from "lucide-react";`
- L4: `import tenantApi from "../../api/tenantApi";`
- L5: `import { toast } from "react-toastify";`
- L109: `export default LivingWith;`

## frontend/src/components/RoomManager/PdfPreview.jsx

76 lines.

- L1: `import { useEffect, useRef, useState } from "react";`
- L2: `import { ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";`
- L3: `import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";`
- L5: `export default function PdfPreview({ file }) {`

## frontend/src/components/RoomManager/roomDetails.css

8 lines.



## frontend/src/components/RoomManager/RoomDetails.jsx

32 lines.

- L1: `import { useState } from "react";`
- L2: `import { DoorOpen, Pencil, Check, X } from "lucide-react";`
- L3: `import "./roomDetails.css";`
- L4: `import houseApi from "../../api/houseApi";`
- L5: `import { toast } from "react-toastify";`
- L6: `import { formatCurrency } from "../../utils/currency";`
- L7: `export default function RoomDetails({ roomInfo, tenant, onUpdate }) {`

## frontend/src/components/RoomManager/RoomDocuments.css

16 lines.



## frontend/src/components/RoomManager/RoomDocuments.jsx

99 lines.

- L1: `import { useEffect, useRef, useState } from "react";`
- L2: `import { FileText, Upload, Eye, Download, Trash2, Image } from "lucide-react";`
- L3: `import Modal from "../global/Modal";`
- L4: `import documentsApi from "../../api/roomDocumentApi";`
- L5: `import "./RoomDocuments.css";`
- L6: `import PdfPreview from "./PdfPreview";`
- L15: `export default function RoomDocuments({ roomId }) {`

## frontend/src/components/RoomManager/TenantDetails.css

8 lines.



## frontend/src/components/RoomManager/TenantDetails.jsx

29 lines.

- L1: `import tenantApi from "../../api/tenantApi";`
- L2: `import AddTenantModal from "./AddTenantModal";`
- L3: `import "./TenantDetails.css";`
- L4: `import { useState } from "react";`
- L5: `import { UserRound, UserPlus, LogOut, Mail, Phone, CalendarDays, KeyRound } from "lucide-react";`
- L6: `import { toast } from "react-toastify";`
- L7: `import Modal from "../global/Modal";`
- L9: `export default function TenantDetails({ houseId, roomInfo, setTenant, tenant }) {`

## frontend/src/components/Settings/Field.jsx

31 lines.

- L1: `import { useId } from "react";`
- L3: `export default function Field({`

## frontend/src/components/Settings/Icon.jsx

18 lines.

- L2: `export default function Icon({ d, size = 18 }) {`

## frontend/src/components/Settings/icons.js

25 lines.

- L1: `export const ICONS = {`
- L20: `export const NAV = [`

## frontend/src/components/Settings/PasswordField.jsx

36 lines.

- L1: `import { useId, useState } from "react";`
- L2: `import Icon from "./Icon";`
- L3: `import { ICONS } from "./icons";`
- L5: `export default function PasswordField({ label, value, onChange, placeholder }) {`

## frontend/src/components/Settings/PaymentSection.jsx

182 lines.

- L1: `import { useState, useEffect, useContext } from "react";`
- L2: `import { useSearchParams } from "react-router-dom";`
- L3: `import userApi from "../../api/userApi";`
- L4: `import Icon from "./Icon";`
- L5: `import { ICONS } from "./icons";`
- L6: `import AuthContext from "../../context/AuthContext/AuthContext";`
- L8: `export default function PaymentSection() {`

## frontend/src/components/Settings/ProfileSection.jsx

127 lines.

- L1: `import { useState } from "react";`
- L2: `import userApi from "../../api/userApi";`
- L3: `import Field from "./Field";`
- L4: `import SaveBar from "./SaveBar";`
- L5: `import Icon from "./Icon";`
- L6: `import { ICONS } from "./icons";`
- L8: `export default function ProfileSection({ userData, setUserData }) {`

## frontend/src/components/Settings/SaveBar.jsx

51 lines.

- L1: `import Icon from "./Icon";`
- L2: `import { ICONS } from "./icons";`
- L4: `export default function SaveBar({`

## frontend/src/components/Settings/SecuritySection.jsx

124 lines.

- L1: `import { useState } from "react";`
- L2: `import userApi from "../../api/userApi";`
- L3: `import PasswordField from "./PasswordField";`
- L4: `import SaveBar from "./SaveBar";`
- L5: `import Icon from "./Icon";`
- L6: `import { ICONS } from "./icons";`
- L8: `export default function SecuritySection({ userData }) {`

## frontend/src/components/TenantPortalSidebar/TenantPortalSidebar.css

282 lines.



## frontend/src/components/TenantPortalSidebar/TenantPortalSidebar.jsx

2 lines.



## frontend/src/context/AppSettingContext/AppSettingsContext.jsx

24 lines.

- L1: `import { createContext, useContext, useState } from "react";`
- L5: `export const AppSettingsProvider = ({ children }) => {`
- L21: `export const useAppSettings = () => {`

## frontend/src/context/AuthContext/AuthContext.jsx

6 lines.

- L1: `import { createContext } from "react";`
- L5: `export default AuthContext;`

## frontend/src/context/AuthContext/AuthProvider.jsx

17 lines.

- L1: `import { useState, useEffect } from "react";`
- L2: `import AuthContext from "./AuthContext";`
- L3: `import auth from "../../api/auth";`
- L4: `export default function AuthProvider({ children }) {`

## frontend/src/context/AuthContext/ProtectedRouteAuth.jsx

10 lines.

- L1: `import { useContext } from "react";`
- L2: `import { Navigate, Outlet } from "react-router-dom";`
- L3: `import AuthContext from "./AuthContext";`
- L4: `export default function ProtectedRouteAuth({ children, role }) {`

## frontend/src/hooks/useLedger.js

24 lines.

- L1: `import { useCallback, useEffect, useState } from "react";`
- L2: `import { request } from "../api/client";`
- L3: `export default function useLedger(path, params) {`

## frontend/src/index.css

23 lines.



## frontend/src/main.jsx

15 lines.

- L1: `import ReactDOM from "react-dom/client";`
- L2: `import { BrowserRouter } from "react-router-dom";`
- L3: `import App from "./App";`
- L4: `import "./index.css";`
- L5: `import "react-toastify/dist/ReactToastify.css";`
- L6: `import ErrorBoundary from "./components/global/ErrorBoundary";`
- L7: `import "./responsive.css";`
- L8: `import "./theme.css";`

## frontend/src/pages/Dashboard/Dashboard.css

497 lines.



## frontend/src/pages/Dashboard/Dashboard.jsx

93 lines.

- L1: `import { useState, useEffect, useContext } from "react";`
- L2: `import AuthContext from "../../context/AuthContext/AuthContext";`
- L3: `import houseApi from "../../api/houseApi";`
- L4: `import tenantApi from "../../api/tenantApi";`
- L5: `import rentApi from "../../api/rentApi";`
- L6: `import { toast } from "react-toastify";`
- L9: `import DashboardHeader from "../../components/Dashboard/DashboardHeader";`
- L10: `import StatsGrid from "../../components/Dashboard/StatsGrid";`
- L11: `import RentOverview from "../../components/Dashboard/RentOverview";`
- L12: `import RecentTenants from "../../components/Dashboard/RecentTenants";`
- L13: `import RentStatusBreakdown from "../../components/Dashboard/RentStatusBreakdown";`
- L14: `import "./Dashboard.css";`
- L92: `export default Dashboard;`

## frontend/src/pages/home/home.css

2 lines.



## frontend/src/pages/home/Home.jsx

424 lines.



## frontend/src/pages/login/ForgotPassword.jsx

36 lines.

- L1: `import { useState } from "react";`
- L2: `import { NavLink } from "react-router-dom";`
- L3: `import { ArrowLeft, Mail } from "lucide-react";`
- L4: `import auth from "../../api/auth";`
- L5: `import AuthLayout from "../../components/auth/AuthLayout";`
- L6: `import AuthField from "../../components/auth/AuthField";`
- L7: `import AuthSubmit from "../../components/auth/AuthSubmit";`
- L8: `import { emailValid } from "../../components/auth/validation";`
- L9: `export default function ForgotPassword() {`

## frontend/src/pages/login/Login.jsx

9 lines.

- L1: `import { useContext } from "react";`
- L2: `import AuthLayout from "../../components/auth/AuthLayout";`
- L3: `import LoginForm from "../../components/login/LoginForm";`
- L4: `import AuthContext from "../../context/AuthContext/AuthContext";`
- L5: `export default function Login() {`

## frontend/src/pages/login/ResetPassword.jsx

62 lines.

- L1: `import { useContext, useEffect, useState } from "react";`
- L2: `import { NavLink, useLocation } from "react-router-dom";`
- L3: `import { CircleCheck, KeyRound, LoaderCircle } from "lucide-react";`
- L4: `import auth from "../../api/auth";`
- L5: `import AuthContext from "../../context/AuthContext/AuthContext";`
- L6: `import AuthLayout from "../../components/auth/AuthLayout";`
- L7: `import AuthField from "../../components/auth/AuthField";`
- L8: `import AuthSubmit from "../../components/auth/AuthSubmit";`
- L9: `import { passwordValid, passwordHint } from "../../components/auth/validation";`
- L10: `export default function ResetPassword() {`

## frontend/src/pages/logout/logout.css

2 lines.



## frontend/src/pages/logout/Logout.jsx

23 lines.

- L1: `import { useContext, useEffect, useState } from "react";`
- L2: `import { Link } from "react-router-dom";`
- L3: `import { CircleCheck, LogOut, LoaderCircle, ArrowRight, RefreshCw } from "lucide-react";`
- L4: `import AuthContext from "../../context/AuthContext/AuthContext";`
- L5: `import AuthLayout from "../../components/auth/AuthLayout";`
- L6: `import auth from "../../api/auth";`
- L7: `import "./logout.css";`
- L8: `export default function Logout() {`

## frontend/src/pages/Maintenance/Maintenance.jsx

111 lines.

- L1: `import { useContext, useEffect, useRef, useState } from "react";`
- L2: `import { useSearchParams } from "react-router-dom";`
- L3: `import { Wrench, Plus, RefreshCw, ArrowUpRight, MessageSquare, ImagePlus } from "lucide-react";`
- L4: `import AuthContext from "../../context/AuthContext/AuthContext";`
- L5: `import { request, json, API_BASE } from "../../api/client";`
- L6: `import useLedger from "../../hooks/useLedger";`
- L7: `import Modal from "../../components/global/Modal";`
- L8: `import LedgerPagination from "../../components/global/LedgerPagination";`
- L9: `import "../RentHistory/ledger.css";`
- L88: `export default function Maintenance() {`

## frontend/src/pages/Properties/Properties.css

440 lines.



## frontend/src/pages/Properties/Properties.jsx

284 lines.

- L1: `import { useParams, Link } from "react-router-dom";`
- L2: `import { useState, useEffect } from "react";`
- L3: `import "./Properties.css";`
- L4: `import houseApi from "../../api/houseApi";`
- L5: `import Modal from "../../components/global/Modal";`
- L6: `import { toast } from "react-toastify";`
- L7: `import HouseList from "../../components/home/HouseList";`
- L283: `export default Properties;`

## frontend/src/pages/register/Register.jsx

4 lines.

- L1: `import AuthLayout from "../../components/auth/AuthLayout";`
- L2: `import RegisterForm from "../../components/register/RegisterForm";`
- L3: `export default function Register() { return <AuthLayout><RegisterForm /></AuthLayout>; }`

## frontend/src/pages/RentHistory/LandlordRentHistory.jsx

43 lines.

- L1: `import { useState } from "react";`
- L2: `import { Receipt, RefreshCw, Download, Wallet, Clock, CheckCircle2 } from "lucide-react";`
- L3: `import useLedger from "../../hooks/useLedger";`
- L4: `import { API_BASE } from "../../api/client";`
- L5: `import { formatCurrency } from "../../utils/currency";`
- L6: `import LedgerPagination from "../../components/global/LedgerPagination";`
- L7: `import "./ledger.css";`
- L10: `export default function LandlordRentHistory() {`

## frontend/src/pages/RentHistory/ledger.css

95 lines.



## frontend/src/pages/RentManager/RentManager.css

388 lines.



## frontend/src/pages/RentManager/RentManager.jsx

87 lines.

- L1: `import { useEffect, useState, useRef } from "react";`
- L2: `import { useParams, useLocation, useSearchParams, Link } from "react-router-dom";`
- L3: `import { toast } from "react-toastify";`
- L4: `import rentApi from "../../api/rentApi";`
- L5: `import Modal from "../../components/global/Modal";`
- L6: `import { formatCurrency } from "../../utils/currency";`
- L7: `import "./RentManager.css";`
- L8: `export default function RentManager() {`

## frontend/src/pages/RoomManager/RoomManager.css

10 lines.



## frontend/src/pages/RoomManager/RoomManager.jsx

62 lines.

- L1: `import { useNavigate, useParams, Link } from "react-router-dom";`
- L2: `import { useEffect, useState } from "react";`
- L3: `import { ArrowLeft, DoorOpen, Wallet, Users, Trash2, ArrowUpRight } from "lucide-react";`
- L4: `import { toast } from "react-toastify";`
- L5: `import houseApi from "../../api/houseApi";`
- L6: `import tenantApi from "../../api/tenantApi";`
- L7: `import { formatCurrency } from "../../utils/currency";`
- L8: `import RoomDetails from "../../components/RoomManager/RoomDetails";`
- L9: `import TenantDetails from "../../components/RoomManager/TenantDetails";`
- L10: `import LivingWith from "../../components/RoomManager/LivingWith";`
- L11: `import RoomDocuments from "../../components/RoomManager/RoomDocuments";`
- L12: `import "./RoomManager.css";`
- L13: `export default function RoomManager() {`

## frontend/src/pages/setting/Settings.css

432 lines.



## frontend/src/pages/setting/Settings.jsx

21 lines.

- L1: `import { useContext } from "react";`
- L2: `import { useSearchParams } from "react-router-dom";`
- L3: `import AuthContext from "../../context/AuthContext/AuthContext";`
- L4: `import ProfileSection from "../../components/Settings/ProfileSection";`
- L5: `import SecuritySection from "../../components/Settings/SecuritySection";`
- L6: `import PaymentSection from "../../components/Settings/PaymentSection";`
- L7: `import Icon from "../../components/Settings/Icon";`
- L8: `import { NAV } from "../../components/Settings/icons";`
- L9: `import "./Settings.css";`
- L10: `export default function Settings() {`

## frontend/src/pages/Tenant/TenantPage.css

292 lines.



## frontend/src/pages/Tenant/TenantPage.jsx

134 lines.

- L1: `import { useEffect, useState } from "react";`
- L2: `import { useNavigate } from "react-router-dom";`
- L3: `import { toast } from "react-toastify";`
- L4: `import tenantApi from "../../api/tenantApi";`
- L5: `import "./TenantPage.css";`
- L6: `import { formatCurrency } from "../../utils/currency";`
- L8: `export default function TenantPage() {`

## frontend/src/pages/TenantPortalPages/CheckoutResult.jsx

29 lines.

- L1: `import { useEffect, useState } from "react";`
- L2: `import { Link, useSearchParams } from "react-router-dom";`
- L3: `import { request, json } from "../../api/client";`
- L4: `import { formatCurrency } from "../../utils/currency";`
- L5: `export default function CheckoutResult({ cancelled = false }) {`

## frontend/src/pages/TenantPortalPages/Dashboard/DashBoardTenantPortal.css

498 lines.



## frontend/src/pages/TenantPortalPages/Dashboard/DashBoardTenantPortal.jsx

69 lines.

- L1: `import { Link } from "react-router-dom";`
- L2: `import MovedOutNotice from "../../../components/DashBoardTenantPortal/MovedOutNotice";`
- L3: `import { useContext, useEffect, useState } from "react";`
- L4: `import PortalHero from "../../../components/DashBoardTenantPortal/PortalHero";`
- L5: `import RentSection from "../../../components/DashBoardTenantPortal/RentSection";`
- L6: `import InfoSection from "../../../components/DashBoardTenantPortal/InfoSection";`
- L7: `import AuthContext from "../../../context/AuthContext/AuthContext";`
- L8: `import { API_BASE, request, json } from "../../../api/client";`
- L9: `import "./DashBoardTenantPortal.css";`
- L10: `export default function DashBoardTenantPortal() {`

## frontend/src/pages/TenantPortalPages/RentHistoryPortal/RentHistoryPortal.css

340 lines.



## frontend/src/pages/TenantPortalPages/RentHistoryPortal/RentHistoryPortal.jsx

127 lines.

- L1: `import MovedOutNotice from "../../../components/DashBoardTenantPortal/MovedOutNotice";`
- L2: `import { request } from "../../../api/client";`
- L3: `import { useEffect, useState } from "react";`
- L4: `import { Wallet, Receipt, CalendarCheck, AlertTriangle } from "lucide-react";`
- L5: `import RentSummaryCard from "../../../components/RentHistoryPortal/RentSummarCard";`
- L6: `import RentHistoryRow from "../../../components/RentHistoryPortal/RentHistoryRow";`
- L7: `import { formatCurrency } from "../../../utils/currency";`
- L8: `import "./RentHistoryPortal.css";`
- L126: `export default RentHistoryPortal;`

## frontend/src/responsive.css

61 lines.



## frontend/src/theme.css

54 lines.



## frontend/src/utils/currency.js

9 lines.

- L1: `export const formatCurrency = (amount = 0, currency = "INR", locale = "en-IN") => {`

## frontend/src/utils/rentHelper.js

57 lines.

- L2: `export const MONTH_NAMES = [`
- L17: `export function classifyRent(rents) {`
- L51: `export function getGreeting() {`

## frontend/vite.config.js

8 lines.

- L1: `import { defineConfig } from "vite";`
- L2: `import react from "@vitejs/plugin-react";`
- L5: `export default defineConfig({`

## .github/workflows/ci.yml

35 lines.



## README.MD

179 lines.



