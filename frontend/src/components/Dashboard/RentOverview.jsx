import { ListRow } from "../global/RentalUI";
import { formatCurrency } from "../../utils/currency";
import RentStatusBreakdown from "./RentStatusBreakdown";

function collectionRate(paid, total) {
  return total ? Math.round(paid / total * 100) : 0;
}

function OverdueList({ bills, tenants }) {
  const byTenant = new Map(tenants.map(tenant => [tenant._id, tenant]));
  return (
    <section className="rent-arrears" id="overdue">
      <h2>Overdue rent <span>All months · {bills.length}</span></h2>
      {!bills.length && <p>No overdue rent</p>}
      <ul>
        {bills.map(bill => {
          const tenant = byTenant.get(bill.tenantId);
          const due = new Date(bill.dueDate).toLocaleDateString("en-GB", {
            day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
          });
          return (
            <ListRow key={bill._id}>
              <div>
                <strong>{tenant ? `${tenant.firstName} ${tenant.lastName}` : "Tenant unavailable"}</strong>
                <small>Due {due}</small>
              </div>
              <strong>{formatCurrency(bill.rentAmount - bill.amountPaid)}</strong>
            </ListRow>
          );
        })}
      </ul>
    </section>
  );
}

export default function RentOverview({ month, overdue, rentStats, tenants }) {
  const amounts = { collected: 0, pending: 0, overdue: 0, partial: 0 };
  for (const bill of month) {
    amounts.collected += bill.amountPaid;
    if (bill.status !== "paid") amounts[bill.status] += Math.max(0, bill.rentAmount - bill.amountPaid);
  }
  const outstanding = amounts.pending + amounts.overdue + amounts.partial;
  const total = outstanding + amounts.collected;
  return (
    <div className="rent-overview-card rent-summary">
      <section className="soft-panel">
        <h2>This month’s rent</h2>
        <dl>
          <div><dt>Collected</dt><dd>{formatCurrency(amounts.collected)}</dd></div>
          <div><dt>Outstanding</dt><dd>{formatCurrency(outstanding)}</dd></div>
        </dl>
        {total > 0 && <p>{collectionRate(amounts.collected, total)}% of {formatCurrency(total)} collected</p>}
        <RentStatusBreakdown amounts={amounts} />
        {rentStats && <details>
          <summary>All scheduled bills</summary>
          <p>{formatCurrency(rentStats.totalPaid)} of {formatCurrency(rentStats.totalRent)} collected
            {" "}({collectionRate(rentStats.totalPaid, rentStats.totalRent)}%) · {formatCurrency(rentStats.totalPending)} outstanding</p>
          <ul>
            {["paid", "pending", "partial", "overdue"].map(status => {
              const count = rentStats[status + "Count"];
              const percent = collectionRate(count, rentStats.records.length);
              return <li key={status}>{count} {status} ({percent}%)</li>;
            })}
          </ul>
        </details>}
      </section>
      <OverdueList bills={overdue} tenants={tenants} />
    </div>
  );
}
