import { useContext } from "react";
import "./App.css";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/login/Login";
import Footer from "./components/footer/Footer";
import { ToastContainer } from "react-toastify";
import Register from "./pages/register/Register";

import ProtectedRouteAuth from "./context/AuthContext/ProtectedRouteAuth";
import AuthProvider from "./context/AuthContext/AuthProvider"; // Added back
import { AppSettingsProvider } from "./context/AppSettingContext/AppSettingsContext"; // Added back
import RoomManager from "./pages/RoomManager/RoomManager";
import ProtectedLayout from "./components/global/ProtectedLayout";
import Logout from "./pages/logout/logout";
import Settings from "./pages/setting/Settings";
import RentManager from "./pages/RentManager/RentManager";
import TenantPage from "./pages/Tenant/TenantPage";
import Properties from "./pages/Properties/Properties";
import Dashboard from "./pages/Dashboard/Dashboard";
import AuthContext from "./context/AuthContext/AuthContext";

// Imported your new Tenant component
import DashBoardTenantPortal from "./pages/TenantPortalPages/Dashboard/DashBoardTenantPortal";

// 1. Create an inner component to safely consume the context
function AppRoutes() {
  const { userData } = useContext(AuthContext);

  return (
    <>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/logout" element={<Logout />} />
        <Route path="/settings" element={<Settings />} />

        {/* Protected routes with layout */}
        <Route
          element={
            <ProtectedRouteAuth>
              <ProtectedLayout />
            </ProtectedRouteAuth>
          }
        >
          {/* MANAGER-ONLY ROUTES */}
          <Route
            path="/"
            element={
              userData?.role === "tenant" ? (
                <Navigate to="/tenant-dashboard" replace />
              ) : (
                <Dashboard />
              )
            }
          />
          <Route path="/properties" element={<Properties />} />
          <Route path="/properties/:houseId" element={<Properties />} />
          <Route
            path="/properties/:houseId/rooms/:roomId"
            element={<RoomManager />}
          />
          <Route path="/properties/:houseId/rent" element={<RentManager />} />
          <Route path="/tenants" element={<TenantPage />} />

          {/* TENANT-ONLY ROUTES */}
          <Route
            path="/tenantPortal/tenant-dashboard"
            element={<DashBoardTenantPortal />}
          />
        </Route>

        {/* Global Root Traffic Redirect Control */}
        <Route
          path="*"
          element={
            userData ? (
              userData.role === "tenant" ? (
                <Navigate to="/tenantPortal/tenant-dashboard" replace />
              ) : (
                <Navigate to="/" replace />
              )
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>

      <ToastContainer position="top-right" autoClose={3000} />
      <Footer />
    </>
  );
}

// 2. Keep providers at the root of App so Context is available to AppRoutes
export default function App() {
  return (
    <AppSettingsProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </AppSettingsProvider>
  );
}
