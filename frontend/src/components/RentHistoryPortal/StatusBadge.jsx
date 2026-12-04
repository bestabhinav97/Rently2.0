const STATUS_CONFIG = {
  paid: { label: "Paid", className: "status-badge--paid" },
  succeeded: { label: "Paid", className: "status-badge--paid" },
  unpaid: { label: "Pending", className: "status-badge--pending" },
  pending: { label: "Pending", className: "status-badge--pending" },
  overdue: { label: "Overdue", className: "status-badge--overdue" },
  partial: { label: "Partial", className: "status-badge--partial" },
  cancelled: { label: "Cancelled", className: "status-badge--default" },
  failed: { label: "Failed", className: "status-badge--overdue" },
};

function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || {
    label: status || "—",
    className: "status-badge--default",
  };
  return (
    <span className={`status-badge ${config.className}`}>{config.label}</span>
  );
}

export default StatusBadge;
