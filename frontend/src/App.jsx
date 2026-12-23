import { useContext } from "react";
import "./App.css";
import { Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import Login from "./pages/login/Login";
import Register from "./pages/register/Register";
import ForgotPassword from "./pages/login/ForgotPassword";
import ResetPassword from "./pages/login/ResetPassword";
import Logout from "./pages/logout/Logout";
import Footer from "./components/footer/Footer";
import AuthProvider from "./context/AuthContext/AuthProvider";
import AuthContext from "./context/AuthContext/AuthContext";
import ProtectedRouteAuth from "./context/AuthContext/ProtectedRouteAuth";
import ProtectedLayout from "./components/global/ProtectedLayout";
import Settings from "./pages/setting/Settings";
import Dashboard from "./pages/Dashboard/Dashboard";
import Properties from "./pages/Properties/Properties";
import RoomManager from "./pages/RoomManager/RoomManager";
import RentManager from "./pages/RentManager/RentManager";
import TenantPage from "./pages/Tenant/TenantPage";
import DashBoardTenantPortal from "./pages/TenantPortalPages/Dashboard/DashBoardTenantPortal";
import RentHistoryPortal from "./pages/TenantPortalPages/RentHistoryPortal/RentHistoryPortal";
import CheckoutResult from "./pages/TenantPortalPages/CheckoutResult";
import Maintenance from "./pages/Maintenance/Maintenance";
import LandlordRentHistory from "./pages/RentHistory/LandlordRentHistory";
function AppRoutes() {
  const { userData } = useContext(AuthContext);
  const home = userData?.role === "tenant" ? "/tenantPortal/tenant-dashboard" : "/";
  return <>
    <Routes>
      <Route path="/login" element={userData ? <Navigate to={home} replace /> : <Login />} />
      <Route path="/register" element={userData ? <Navigate to={home} replace /> : <Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/logout" element={<Logout />} />
      <Route element={<ProtectedRouteAuth><ProtectedLayout /></ProtectedRouteAuth>}>
        <Route path="/settings" element={<Settings />} />
        <Route element={<ProtectedRouteAuth role="landlord" />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/properties" element={<Properties />} />
          <Route path="/properties/:houseId" element={<Properties />} />
          <Route path="/properties/:houseId/rooms/:roomId" element={<RoomManager />} />
          <Route path="/properties/:houseId/rent" element={<RentManager />} />
          <Route path="/tenants" element={<TenantPage />} />
          <Route path="/maintenance" element={<Maintenance />} />
          <Route path="/rent-history" element={<LandlordRentHistory />} />
        </Route>
        <Route element={<ProtectedRouteAuth role="tenant" />}>
          <Route path="/tenantPortal/tenant-dashboard" element={<DashBoardTenantPortal />} />
          <Route path="/tenantPortal/rent-history" element={<RentHistoryPortal />} />
          <Route path="/tenantPortal/maintenance" element={<Maintenance />} />
          <Route path="/payment-success" element={<CheckoutResult />} />
          <Route path="/payment-cancelled" element={<CheckoutResult cancelled />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to={userData ? home : "/login"} replace />} />
    </Routes>
    {!userData && <ToastContainer autoClose={3000} icon={false} hideProgressBar />}
    {!userData && <Footer />}
  </>;
}
export default function App() { return <AuthProvider><AppRoutes /></AuthProvider>; }
