import RentCard from "./RentCard";
import { classifyRent } from "../../utils/rentHelper";

export default function RentSection({ rents, onPay, busy }) {
  const rentGroups = rents ? classifyRent(rents) : null;
  if (!rentGroups) return null;

  const urgentCount = rentGroups.overdue.length + rentGroups.dueNow.length;

  return (
    <div className="tp-rent-section">
      <div className="tp-rent-section-header">
        <h2 className="tp-section-heading">Rent</h2>
        {urgentCount > 0 && (
          <span className="tp-urgent-badge">
            {urgentCount} action{urgentCount > 1 ? "s" : ""} needed
          </span>
        )}
      </div>

      {/* Overdue */}
      {rentGroups.overdue.map((r) => (
        <RentCard key={r._id} record={r} highlight="overdue" onPay={onPay} busy={busy} />
      ))}

      {/* Due this month */}
      {rentGroups.dueNow.map((r) => (
        <RentCard key={r._id} record={r} highlight="due" onPay={onPay} busy={busy} />
      ))}

      {/* Upcoming — show next 3 */}
      {rentGroups.upcoming.slice(0, 3).map((r) => (
        <RentCard key={r._id} record={r} highlight="upcoming" onPay={onPay} busy={busy} />
      ))}

      {/* Paid summary */}
      {rentGroups.paid.length > 0 && (
        <div className="tp-paid-summary">
          <svg viewBox="0 0 20 20" fill="none">
            <circle
              cx="10"
              cy="10"
              r="8"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <path
              d="M6.5 10l2.5 2.5 4-4"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {rentGroups.paid.length} payment
          {rentGroups.paid.length > 1 ? "s" : ""} completed
        </div>
      )}
    </div>
  );
}
