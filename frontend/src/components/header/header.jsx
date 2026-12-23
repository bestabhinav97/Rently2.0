import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, Settings, Building, Receipt, Wrench } from "lucide-react";
import Brand from "../global/Brand";
export default function Header({ userData }) {
  const navigate = useNavigate();

  const tenant = userData?.role === "tenant";
  const home = tenant ? "/tenantPortal/tenant-dashboard" : "/";
  const links = tenant ? [[home, "Dashboard", LayoutDashboard], ["/tenantPortal/rent-history", "Rent history", Receipt], ["/tenantPortal/maintenance", "Maintenance", Wrench], ["/settings", "Settings", Settings]] : [["/", "Dashboard", LayoutDashboard], ["/tenants", "Tenants", Users, "tour-sidebar-tenants"], ["/properties", "Properties", Building, "tour-sidebar-properties"], ["/rent-history", "Rent history", Receipt], ["/maintenance", "Maintenance", Wrench], ["/settings", "Settings", Settings]];
  const logout = () => navigate("/logout");
  return <header className={`sidebar app-sidebar ${tenant ? "app-sidebar--tenant" : ""}`}>
    <Brand to={home} className="logo" />
    <div className="nav-section"><span className="nav-label">OVERVIEW</span><nav aria-label="Main navigation"><ul>
      {links.map(([to, label, Icon, extra = ""]) => <li key={to}>
        <NavLink to={to} end={to === "/"}
          className={({ isActive }) => `${isActive ? "active" : ""} ${extra}`}>
          <Icon size={18} />
          <span>{label}</span>
        </NavLink>
      </li>)}
    </ul></nav></div>
    <div className="sidebar-footer"><div className="user-info"><div className="avatar">{userData?.firstName?.[0]}{userData?.lastName?.[0]}</div><div className="user-details"><span className="header-user-name">{userData?.firstName}</span><span className="user-role">{tenant ? "Tenant" : "Property manager"}</span></div></div><button onClick={logout}>Logout</button></div>
  </header>;
}
