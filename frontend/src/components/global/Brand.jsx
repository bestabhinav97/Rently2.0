import { Link } from "react-router-dom";
import { Building2 } from "lucide-react";
export default function Brand({ to = "/login", className = "" }) {
  return <Link className={`auth-brand ${className}`} to={to} aria-label="Rently home"><span><Building2 size={23} /></span>Rently<span className="auth-brand-dot">.</span></Link>;
}
