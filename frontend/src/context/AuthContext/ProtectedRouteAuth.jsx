import { useContext, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import AuthContext from "./AuthContext";
import auth from "../../api/auth";

function ProtectedRouteAuth({ children }) {
  const { userData, setUserData } = useContext(AuthContext);
  if (!userData) return <Navigate to="/login" />;

  if (userData) {
    return children;
  }
}

export default ProtectedRouteAuth;
