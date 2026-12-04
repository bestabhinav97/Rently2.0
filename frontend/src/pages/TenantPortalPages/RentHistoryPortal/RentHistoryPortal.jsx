import MovedOutNotice from "../../../components/DashBoardTenantPortal/MovedOutNotice";
import { request } from "../../../api/client";
import { useEffect, useState } from "react";
import { Wallet, Receipt, CalendarCheck, AlertTriangle } from "lucide-react";
import RentSummaryCard from "../../../components/RentHistoryPortal/RentSummarCard";
import RentHistoryRow from "../../../components/RentHistoryPortal/RentHistoryRow";
import { formatCurrency } from "../../../utils/currency";
import "./RentHistoryPortal.css";

function RentHistoryPortal() {
  const [movedOut, setMovedOut] = useState(false);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [outstanding, setOutstanding] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await request("/users/getRentHistory");
        if (!data.success) throw new Error(data.message);
        if (!cancelled) { setEntries(data.data); setOutstanding(data.outstanding); setMovedOut(data.movedOut); }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.message ||
              "Something went wrong while loading your rent history.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner" />
        <p>Loading your rent history…</p>
      </div>
    );
  }

  const currency = entries[0]?.currency;

  const totalPaid = entries.reduce(
    (sum, e) => (e.status === "succeeded" ? sum + Number(e.amount || 0) : sum),
    0,
  );

  const paymentsMade = entries.filter((e) => e.status === "succeeded").length;

  const onTime = entries.filter((e) => {
    const record = e.rentPaymentId;
    if (e.status !== "succeeded" || !record || typeof record !== "object" || !record.dueDate || !e.paidAt)
      return false;
    return new Date(e.paidAt).toISOString().slice(0, 10) <= new Date(record.dueDate).toISOString().slice(0, 10);
  }).length;

  return (
    <div className="dashboard-container">
      {movedOut && <MovedOutNotice />}

      <div className="stats-grid rent-stats-grid">
        <RentSummaryCard
          icon={<Wallet />}
          iconClass="stat-icon-purple"
          value={formatCurrency(totalPaid, currency)}
          label="Total Paid"
        />
        <RentSummaryCard
          icon={<Receipt />}
          iconClass="stat-icon-cyan"
          value={paymentsMade}
          label="Payments Made"
        />
        <RentSummaryCard
          icon={<CalendarCheck />}
          iconClass="stat-icon-green"
          value={onTime}
          label="Paid On Time"
        />
        <RentSummaryCard
          icon={<AlertTriangle />}
          iconClass="stat-icon-orange"
          value={outstanding}
          label="Outstanding"
        />
      </div>

      <div className="dashboard-card">
        <h2 className="section-title">Payment History</h2>

        {error && <p role="alert" className="empty-state-text">{error} <button onClick={() => setAttempt(a => a + 1)}>Retry</button></p>}

        {!error && entries.length === 0 && (
          <p className="empty-state-text">No rent payments recorded yet.</p>
        )}

        {!error && entries.length > 0 && (
          <div className="rent-history-list">
            {entries.map((entry) => (
              <RentHistoryRow
                key={entry._id?.$oid || entry._id}
                entry={entry}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default RentHistoryPortal;
