import { useState, useEffect } from "react";
import AuthContext from "./AuthContext";
import auth from "../../api/auth";

export default function AuthProvider({ children }) {
  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    async function getAuth() {
      try {
        const res = await auth.authCheck();
        if (res.success) {
          console.log("FROM CONTEXT", res.user);
          setUserData(res.user.user);
        } else {
          setUserData(null);
        }
      } catch (error) {
        console.log(error);
      } finally {
        setIsLoading(false);
      }
    }
    getAuth();
  }, []);
  if (isLoading) return <p>LOADING...</p>;
  return (
    <AuthContext.Provider value={{ userData, setUserData }}>
      {children}
    </AuthContext.Provider>
  );
}
