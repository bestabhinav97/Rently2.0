import { formatCurrency } from "../../utils/currency";

export default function InfoSection({ room, tenant }) {
  const moveInDate = tenant?.moveInDate
    ? new Date(tenant.moveInDate).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <div className="tp-sections">
      {/* Space details */}
      <div className="tp-section">
        <h2 className="tp-section-heading">Your space</h2>
        <div className="tp-info-list">
          <div className="tp-info-row">
            <span className="tp-info-label">Room</span>
            <span className="tp-info-value">Room {room.roomNumber}</span>
          </div>
          <div className="tp-info-row">
            <span className="tp-info-label">Status</span>
            <span className="tp-status-badge">{room.roomStatus}</span>
          </div>
          <div className="tp-info-row">
            <span className="tp-info-label">Monthly rent</span>
            <span className="tp-info-value tp-rent">
              {formatCurrency(room.roomRent)}
            </span>
          </div>
          <div className="tp-info-row">
            <span className="tp-info-label">Move-in</span>
            <span className="tp-info-value">{moveInDate}</span>
          </div>
          {room.roomNotes && room.roomNotes !== "nil" && (
            <div className="tp-info-row">
              <span className="tp-info-label">Notes</span>
              <span className="tp-info-value">{room.roomNotes}</span>
            </div>
          )}
        </div>
      </div>

      {/* Contact Details */}
      <div className="tp-section">
        <h2 className="tp-section-heading">Contact info</h2>
        <div className="tp-info-list">
          <div className="tp-info-row">
            <span className="tp-info-label">Email</span>
            <span className="tp-info-value">{tenant.email}</span>
          </div>
          <div className="tp-info-row">
            <span className="tp-info-label">Phone</span>
            <span className="tp-info-value">{tenant.phoneNumber}</span>
          </div>
          <div className="tp-info-row">
            <span className="tp-info-label">Living with</span>
            <span className="tp-info-value">
              {tenant.livingWith?.length > 0
                ? tenant.livingWith.join(", ")
                : "Solo occupant"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
