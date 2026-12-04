import { useState, useEffect } from "react";
import AuthContext from "./AuthContext";
import auth from "../../api/auth";
export default function AuthProvider({ children }) {
  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    let active = true;
    auth.authCheck().then(res => {
      if (active) { setUserData(res.success ? res.data : null); setIsLoading(false); }
    });
    return () => { active = false; };
  }, []);
  if (isLoading) return <p role="status" className="page-state">Loading your session...</p>;
  return <AuthContext.Provider value={{ userData, setUserData }}>{children}</AuthContext.Provider>;
}
