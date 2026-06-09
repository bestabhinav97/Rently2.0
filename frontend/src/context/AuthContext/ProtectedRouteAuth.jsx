import { useContext, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import AuthContext from "./AuthContext";
import auth from "../../api/auth";

function ProtectedRouteAuth({ children }) {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/login" />;

  if (user) {
    return children;
  }
}

export default ProtectedRouteAuth;
