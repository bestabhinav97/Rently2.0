import { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import AuthContext from "./AuthContext";
export default function ProtectedRouteAuth({ children, role }) {
  const { userData } = useContext(AuthContext);
  if (!userData) return <Navigate to="/login" replace />;
  if (role && userData.role !== role) return <Navigate to={userData.role === "tenant" ? "/tenantPortal/tenant-dashboard" : "/"} replace />;
  return children || <Outlet />;
}
