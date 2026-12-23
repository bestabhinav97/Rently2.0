import { formatCurrency } from "../../utils/currency";

export default function RentStatusBreakdown({ amounts }) {
  const segments = [
    ["Collected", amounts.collected, "green"],
    ["Overdue", amounts.overdue, "overdue"],
    ["Partial balance", amounts.partial, "partial"],
    ["Pending", amounts.pending, "muted"],
  ].filter(([, amount]) => amount > 0);

  if (!segments.length) return <p>No rent scheduled this month</p>;
  return (
    <div className="rent-distribution">
      <div className="rent-bar" aria-hidden="true">
        {segments.map(([label, amount, color]) => (
          <span key={label} style={{ flex: amount, background: `var(--${color})` }} />
        ))}
      </div>
      <ul>
        {segments.map(([label, amount, color]) => (
          <li key={label}>
            <i style={{ background: `var(--${color})` }} />
            {label} {formatCurrency(amount)}
          </li>
        ))}
      </ul>
    </div>
  );
}
