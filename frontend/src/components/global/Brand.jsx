import { Link } from "react-router-dom";
export default function Brand({ to = "/login", className = "" }) {
  return <Link className={`auth-brand ${className}`} to={to} aria-label="Rently home">Rently</Link>;
}
