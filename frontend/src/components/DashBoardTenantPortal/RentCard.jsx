import { formatCurrency } from "../../utils/currency";
import { MONTH_NAMES } from "../../utils/rentHelper";

import { useState } from "react";

export default function RentCard({ record, highlight, onPay, busy }) {
  const [now] = useState(() => Date.now());
  const due = new Date(record.dueDate);
  const monthLabel = `${MONTH_NAMES[record.month - 1]} ${record.year}`;
  const dueDateLabel = due.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const daysOverdue =
    highlight === "overdue"
      ? Math.floor((now - due.getTime()) / 86400000)
      : null;

  return (
    <div className={`tp-rent-card tp-rent-${highlight}`}>
      <div className="tp-rent-card-left">
        <div className="tp-rent-month">{monthLabel}</div>
        <div className="tp-rent-due-date">
          {highlight === "overdue"
            ? `${daysOverdue} day${daysOverdue !== 1 ? "s" : ""} overdue`
            : `Due ${dueDateLabel}`}
        </div>
        {record.amountPaid > 0 && (
          <div className="tp-rent-partial-note">
            {formatCurrency(record.amountPaid)} paid
          </div>
        )}
      </div>

      <div className="tp-rent-card-right">
        <div className="tp-rent-amount">
          {formatCurrency(record.rentAmount - record.amountPaid)}
        </div>
        {(highlight === "overdue" || highlight === "due") && (
          <button className="tp-pay-btn" disabled={busy} onClick={() => onPay(record)}>
            {busy ? "Opening checkout..." : "Pay now"}
          </button>
        )}
        {highlight === "upcoming" && (
          <span className="tp-upcoming-badge">Upcoming</span>
        )}
      </div>
    </div>
  );
}
