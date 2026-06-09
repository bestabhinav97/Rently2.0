import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import "./header.css";
import logo from "../../assets/logo.png";
import auth from "../../api/auth";
import { useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, Settings, Building } from "lucide-react";
import { useAppSettings } from "../../context/AppSettingContext/AppSettingsContext";

function Header({ userData, setUserData }) {
  const navigate = useNavigate();
  const { currency, setCurrency } = useAppSettings();

  function handleLogout() {
    async function logout() {
      try {
        let res = await auth.logout();
        console.log(res.data);
        navigate("/logout");
        setUserData(null);
      } catch (error) {
        console.log(error);
      }
    }
    logout();
  }

  return (
    <header className="sidebar">
      <Link to="/" className="logo">
        <img src={logo} alt="logo" />
      </Link>
      {console.log(userData)}

      <div className="nav-section">
        <span className="nav-label">OVERVIEW</span>

        <nav>
          <ul>
            <li>
              <NavLink
                to="/"
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                <LayoutDashboard size={18} />
                <span> Dashboard</span>
              </NavLink>
            </li>

            <li>
              {/* UPDATED: Added tour-sidebar-tenants class */}
              <NavLink
                to="/tenants"
                className={({ isActive }) =>
                  isActive
                    ? "active tour-sidebar-tenants"
                    : "tour-sidebar-tenants"
                }
              >
                <Users size={18} />
                <span> Tenants</span>
              </NavLink>
            </li>

            <li>
              {/* UPDATED: Added tour-sidebar-properties class */}
              <NavLink
                to="/properties"
                className={({ isActive }) =>
                  isActive
                    ? "active tour-sidebar-properties"
                    : "tour-sidebar-properties"
                }
              >
                <Building size={18} />
                <span> Properties</span>
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/settings"
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                <Settings size={18} />
                <span> Settings</span>
              </NavLink>
            </li>
          </ul>
          <>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              <option value="INR">INR</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="SEK">SEK</option>
            </select>

            {/* existing content */}
          </>
        </nav>
      </div>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="avatar">
            {userData
              ? `${userData.firstName?.charAt(0) || ""}${
                  userData.lastName?.charAt(0) || ""
                }`
              : ""}
          </div>
          <div className="user-details">
            <span className="header-user-name">
              {userData?.firstName || ""}
            </span>
            <span className="user-role">Property manager</span>
          </div>
        </div>
        {userData ? (
          <button onClick={handleLogout}>LOGOUT</button>
        ) : (
          <NavLink
            to="/login"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            LOGIN
          </NavLink>
        )}
      </div>
    </header>
  );
}

export default Header;
