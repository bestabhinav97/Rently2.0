import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CircleCheck, LogOut, LoaderCircle, ArrowRight, RefreshCw } from "lucide-react";
import AuthContext from "../../context/AuthContext/AuthContext";
import AuthLayout from "../../components/auth/AuthLayout";
import auth from "../../api/auth";
import "./logout.css";
export default function Logout() {
  const { userData, setUserData } = useContext(AuthContext);
  const [result, setResult] = useState(null), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    auth.logout().then(res => { if (active) { if (res.success) setUserData(null); setResult(res); } });
    return () => { active = false; };
  }, [setUserData, attempt]);
  return <AuthLayout><div className="logout-result">
    <div className="auth-result-icon">{!result ? <LoaderCircle size={26} className="auth-spinner" /> : result.success ? <CircleCheck size={28} /> : <LogOut size={26} />}</div>
    <div className="auth-form-header"><h1>{!result ? "Signing you out" : result.success ? "You are logged out" : "Unable to log out"}</h1><p>{!result ? "Closing your Rently session. This will only take a moment." : result.success ? "Your session has ended. We will be here when you need us." : "Your session is still open. Please retry to finish signing out."}</p></div>
    {!result && <p className="auth-result-copy" role="status">Logging out securely...</p>}
    {result?.success ? <><p className="auth-result-copy">Your properties, documents and rent history will be ready when you return.</p><Link className="auth-submit auth-link-button" to="/login">Log back in<ArrowRight size={17} /></Link></> : result && <><p className="auth-notice" role="alert">{result.message}</p><button className="auth-submit" onClick={() => { setResult(null); setAttempt(a => a + 1); }}><RefreshCw size={16} />Retry</button><Link className="auth-back" to={userData?.role === "tenant" ? "/tenantPortal/tenant-dashboard" : "/"}>Return to dashboard</Link></>}
  </div></AuthLayout>;
}
