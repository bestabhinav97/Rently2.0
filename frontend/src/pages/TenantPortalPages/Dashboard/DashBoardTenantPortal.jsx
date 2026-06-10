import { useContext, useEffect, useState } from "react";
import AuthContext from "../../../context/AuthContext/AuthContext";
import "./DashBoardTenantPortal.css";

const API_BASE = "http://localhost:3000";

export default function DashBoardTenantPortal() {
  const { userData } = useContext(AuthContext);
  const [residentInfo, setResidentInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const getResidentInfo = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `${API_BASE}/portal/getTenantResidentInfo`,
          { method: "GET", credentials: "include" },
        );
        const data = await response.json();
        if (response.ok) setResidentInfo(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    if (userData?._id) getResidentInfo();
  }, [userData]);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  };

  const moveInDate = residentInfo?.tenant?.moveInDate
    ? new Date(residentInfo.tenant.moveInDate).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : null;

  const hasImage = residentInfo?.house?.images?.length > 0 && !imgError;

  const initials =
    `${userData?.firstName?.[0] || ""}${userData?.lastName?.[0] || ""}`.toUpperCase();

  if (loading) {
    return (
      <div className="tp-container">
        <div className="tp-loading">
          <div className="tp-spinner" />
          <p>Loading…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="tp-container">
      {/* ── Hero ── */}
      <div className="tp-hero">
        {hasImage ? (
          <img
            className="tp-hero-img"
            src={`${API_BASE}${residentInfo.house.images[0]}`}
            alt={residentInfo.house.name}
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="tp-hero-placeholder">
            <svg viewBox="0 0 64 64" fill="none">
              <path
                d="M8 28L32 8l24 20v28a2 2 0 01-2 2H10a2 2 0 01-2-2V28z"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path
                d="M24 56V36h16v20"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            </svg>
            <span>No photo available</span>
          </div>
        )}

        {/* Gradient overlay with greeting */}
        <div className="tp-hero-overlay">
          <div className="tp-hero-text">
            <p className="tp-hero-greeting">{greeting()}</p>
            <h1 className="tp-hero-name">
              {userData?.firstName} {userData?.lastName}
            </h1>
          </div>
          <div className="tp-hero-avatar">{initials}</div>
        </div>
      </div>

      {residentInfo && (
        <div className="tp-body">
          {/* ── Property pill ── */}
          <div className="tp-property-pill">
            <div className="tp-property-pill-icon">
              <svg viewBox="0 0 20 20" fill="none">
                <path
                  d="M2 8.5L10 2l8 6.5V17a1 1 0 01-1 1H3a1 1 0 01-1-1V8.5z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M7.5 18v-6h5v6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div className="tp-property-pill-text">
              <span className="tp-property-name">
                {residentInfo.house.name}
              </span>
              <span className="tp-property-address">
                {residentInfo.house.address}
              </span>
            </div>
            <span className="tp-type-badge">{residentInfo.house.type}</span>
          </div>

          {/* ── Info sections ── */}
          <div className="tp-sections">
            {/* Room & Rent */}
            <div className="tp-section">
              <h2 className="tp-section-heading">Your Space</h2>
              <div className="tp-info-list">
                <div className="tp-info-row">
                  <span className="tp-info-label">Room</span>
                  <span className="tp-info-value">
                    Room {residentInfo.room.roomNumber}
                  </span>
                </div>
                <div className="tp-info-row">
                  <span className="tp-info-label">Status</span>
                  <span className="tp-status-badge">
                    {residentInfo.room.roomStatus}
                  </span>
                </div>
                <div className="tp-info-row">
                  <span className="tp-info-label">Monthly Rent</span>
                  <span className="tp-info-value tp-rent">
                    {residentInfo.room.roomRent.toLocaleString()} SEK
                  </span>
                </div>
                <div className="tp-info-row">
                  <span className="tp-info-label">Move-in</span>
                  <span className="tp-info-value">{moveInDate}</span>
                </div>
                {residentInfo.room.roomNotes &&
                  residentInfo.room.roomNotes !== "nil" && (
                    <div className="tp-info-row">
                      <span className="tp-info-label">Notes</span>
                      <span className="tp-info-value">
                        {residentInfo.room.roomNotes}
                      </span>
                    </div>
                  )}
              </div>
            </div>

            {/* Contact */}
            <div className="tp-section">
              <h2 className="tp-section-heading">Contact Info</h2>
              <div className="tp-info-list">
                <div className="tp-info-row">
                  <span className="tp-info-label">Email</span>
                  <span className="tp-info-value">
                    {residentInfo.tenant.email}
                  </span>
                </div>
                <div className="tp-info-row">
                  <span className="tp-info-label">Phone</span>
                  <span className="tp-info-value">
                    {residentInfo.tenant.phoneNumber}
                  </span>
                </div>
                <div className="tp-info-row">
                  <span className="tp-info-label">Living with</span>
                  <span className="tp-info-value">
                    {residentInfo.tenant.livingWith?.length > 0
                      ? residentInfo.tenant.livingWith.join(", ")
                      : "Solo occupant"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
