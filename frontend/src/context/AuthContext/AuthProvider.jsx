import { useState, useEffect } from "react";
import AuthContext from "./AuthContext";
import auth from "../../api/auth";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    async function getAuth() {
      try {
        const res = await auth.authCheck();
        if (res.success) {
          setUser(res.userId);
        } else {
          setUser(null);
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
    <AuthContext.Provider value={{ user, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}
