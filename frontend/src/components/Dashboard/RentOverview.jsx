import { formatCurrency } from "../../utils/currency";

function RentOverview({ rentStats }) {
  const collectionRate =
    rentStats?.totalRent > 0
      ? Math.round((rentStats.totalPaid / rentStats.totalRent) * 100)
      : 0;

  return (
    <div className="rent-overview-card">
      <h2 className="section-title">Rent Overview</h2>
      <div className="rent-overview-grid">
        <div className="rent-overview-item rent-collected">
          <div className="rent-overview-amount">
            {formatCurrency(rentStats?.totalPaid)}
          </div>
          <div className="rent-overview-label">Collected</div>
          <div className="rent-overview-count">
            {rentStats?.paidCount || 0} payments
          </div>
        </div>

        <div className="rent-overview-divider" />

        <div className="rent-overview-item rent-pending">
          <div className="rent-overview-amount">
            {formatCurrency(rentStats?.totalPending)}
          </div>
          <div className="rent-overview-label">Outstanding</div>
          <div className="rent-overview-count">
            {(rentStats?.pendingCount || 0) + (rentStats?.overdueCount || 0)}{" "}
            payments
          </div>
        </div>

        <div className="rent-overview-divider" />

        <div className="rent-overview-item rent-overdue">
          <div className="rent-overview-amount">
            {rentStats?.overdueCount || 0}
          </div>
          <div className="rent-overview-label">Overdue</div>
          <div className="rent-overview-count">records</div>
        </div>

        <div className="rent-overview-divider" />

        <div className="rent-overview-item rent-partial">
          <div className="rent-overview-amount">
            {rentStats?.partialCount || 0}
          </div>
          <div className="rent-overview-label">Partial</div>
          <div className="rent-overview-count">records</div>
        </div>
      </div>

      <div className="collection-bar-wrap">
        <div className="collection-bar">
          <div
            className="collection-bar-fill"
            style={{ width: `${collectionRate}%` }}
          />
        </div>
        <span className="collection-bar-label">
          {collectionRate}% collected across scheduled bills
        </span>
      </div>
    </div>
  );
}

export default RentOverview;
