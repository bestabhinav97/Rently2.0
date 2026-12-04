import { getGreeting } from "../../utils/rentHelper";

export default function PortalHero({
  userData,
  house,
  API_BASE,
  imgError,
  onImgError,
}) {
  const initials =
    `${userData?.firstName?.[0] || ""}${userData?.lastName?.[0] || ""}`.toUpperCase();
  const hasImage = house?.images?.length > 0 && !imgError;

  return (
    <div className="tp-hero">
      {hasImage ? (
        <img
          className="tp-hero-img"
          src={`${API_BASE}${house.images[0]}`}
          alt={house.name}
          onError={onImgError}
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
      <div className="tp-hero-overlay">
        <div className="tp-hero-text">
          <p className="tp-hero-greeting">{getGreeting()}</p>
          <h1 className="tp-hero-name">
            {userData?.firstName} {userData?.lastName}
          </h1>
        </div>
        <div className="tp-hero-avatar">{initials}</div>
      </div>
    </div>
  );
}
