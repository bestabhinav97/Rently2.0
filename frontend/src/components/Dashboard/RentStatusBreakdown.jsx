
function RentStatusBreakdown({ rentStats }) {
  const totalRecords =
    (rentStats?.paidCount || 0) +
    (rentStats?.pendingCount || 0) +
    (rentStats?.partialCount || 0) +
    (rentStats?.overdueCount || 0);

  const paidPct = totalRecords
    ? Math.round(((rentStats?.paidCount || 0) / totalRecords) * 100)
    : 0;
  const overduePct = totalRecords
    ? Math.round(((rentStats?.overdueCount || 0) / totalRecords) * 100)
    : 0;
  const partialPct = totalRecords
    ? Math.round(((rentStats?.partialCount || 0) / totalRecords) * 100)
    : 0;
  const pendingPct = totalRecords
    ? Math.round(((rentStats?.pendingCount || 0) / totalRecords) * 100)
    : 0;

  return (
    <div className="dashboard-card">
      <h2 className="section-title">Rent Status Breakdown</h2>
      {totalRecords === 0 ? (
        <p className="empty-state-text">No rent records yet</p>
      ) : (
        <div className="donut-section">
          <div
            className="donut"
            style={{
              background: `conic-gradient(
                #059669 0% ${paidPct}%,
                #dc2626 ${paidPct}% ${paidPct + overduePct}%,
                #ea580c ${paidPct + overduePct}% ${paidPct + overduePct + partialPct}%,
                #94a3b8 ${paidPct + overduePct + partialPct}% 100%
              )`,
            }}
          >
            <div className="donut-hole">
              <div className="donut-center-number">{totalRecords}</div>
              <div className="donut-center-label">records</div>
            </div>
          </div>

          <div className="donut-legend">
            <div className="legend-item">
              <span className="legend-dot" style={{ background: "#059669" }} />
              <span className="legend-label">Paid</span>
              <span className="legend-value">
                {rentStats?.paidCount || 0} <em>({paidPct}%)</em>
              </span>
            </div>
            <div className="legend-item">
              <span className="legend-dot" style={{ background: "#dc2626" }} />
              <span className="legend-label">Overdue</span>
              <span className="legend-value">
                {rentStats?.overdueCount || 0} <em>({overduePct}%)</em>
              </span>
            </div>
            <div className="legend-item">
              <span className="legend-dot" style={{ background: "#ea580c" }} />
              <span className="legend-label">Partial</span>
              <span className="legend-value">
                {rentStats?.partialCount || 0} <em>({partialPct}%)</em>
              </span>
            </div>
            <div className="legend-item">
              <span className="legend-dot" style={{ background: "#94a3b8" }} />
              <span className="legend-label">Pending</span>
              <span className="legend-value">
                {rentStats?.pendingCount || 0} <em>({pendingPct}%)</em>
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RentStatusBreakdown;
