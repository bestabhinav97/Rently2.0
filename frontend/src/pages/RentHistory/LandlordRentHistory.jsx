import { useState } from "react";
import { Receipt, RefreshCw, Download, Wallet, Clock, CheckCircle2 } from "lucide-react";
import useLedger from "../../hooks/useLedger";
import { API_BASE } from "../../api/client";
import { formatCurrency } from "../../utils/currency";
import LedgerPagination from "../../components/global/LedgerPagination";
import "./ledger.css";
const statuses = { succeeded: "Paid", pending: "Pending", failed: "Failed", cancelled: "Cancelled" };
const initial = { search: "", houseId: "", status: "", method: "", from: "", to: "", page: 1 };
export default function LandlordRentHistory() {
  const [filters, setFilters] = useState(initial), [busy, setBusy] = useState(""), [receiptError, setReceiptError] = useState("");
  const { result, loading, error, refresh } = useLedger("/users/getRentHistory", filters);
  const change = (key, value) => setFilters(previous => ({ ...previous, [key]: value, page: 1 }));
  async function receipt(id) {
    if (busy) return;
    setBusy(id); setReceiptError("");
    try {
      const response = await fetch(`${API_BASE}/users/downloadInvoice?paymentId=${id}`, { credentials: "include" });
      if (!response.ok) { const data = await response.json(); throw new Error(data.message || "Unable to download receipt"); }
      const blob = await response.blob(), url = URL.createObjectURL(blob), link = document.createElement("a");
      link.href = url; link.download = `Rent-receipt-${id.slice(0, 8)}.pdf`; document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) { setReceiptError(error.message || "Unable to download receipt. Try again."); }
    finally { setBusy(""); }
  }
  const collected = result?.summary.collected || [];
  return <div className="ledger-page">
    <div className="ledger-heading"><div><p className="ledger-eyebrow">PAYMENT LEDGER</p><h1><Receipt size={26} />Rent history</h1><p>Review payments across your properties and download completed payment receipts.</p></div><button className="action-secondary" onClick={refresh} disabled={loading}><RefreshCw size={16} />Refresh</button></div>
    <div className="ledger-summary"><div className="ledger-summary-card"><span><Wallet size={17} />Rent collected</span><strong>{collected.length ? collected.map(total => <span key={total.currency}>{formatCurrency(total.amount, total.currency)}</span>) : formatCurrency(0)}</strong><small>Completed payments in this view</small></div><div className="ledger-summary-card"><span><CheckCircle2 size={17} />Completed payments</span><strong>{result?.summary.counts.succeeded || 0}</strong><small>Manual and online payments</small></div><div className="ledger-summary-card"><span><Clock size={17} />Pending payments</span><strong>{result?.summary.counts.pending || 0}</strong><small>Checkout attempts awaiting completion</small></div></div>
    <section className="ledger-panel" aria-label="Rent payment history"><div className="ledger-filters"><label className="ledger-search">Search payments<input type="search" value={filters.search} onChange={event => change("search", event.target.value)} placeholder="Tenant, property or room" maxLength={120} /></label><label>Property<select aria-label="Property" value={filters.houseId} onChange={event => change("houseId", event.target.value)}><option value="">All properties</option>{result?.properties.map(house => <option key={house._id} value={house._id}>{house.name}</option>)}</select></label><label>Status<select aria-label="Status" value={filters.status} onChange={event => change("status", event.target.value)}><option value="">All statuses</option>{Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label><label>Payment method<select aria-label="Payment method" value={filters.method} onChange={event => change("method", event.target.value)}><option value="">All methods</option><option value="manual">Manual</option><option value="stripe">Online</option></select></label><label>From date<input type="date" value={filters.from} onChange={event => change("from", event.target.value)} max={filters.to || undefined} /></label><label>To date<input type="date" value={filters.to} onChange={event => change("to", event.target.value)} min={filters.from || undefined} /></label><button className="action-secondary" onClick={() => setFilters(initial)}>Reset filters</button></div>
      <p className="ledger-hint ledger-room-filter">Dates refer to payment activity. Pending, failed and cancelled attempts are excluded from rent collected. Manual entries show the current amount recorded for each bill.</p>
      {receiptError && <p className="ledger-error ledger-room-filter" role="alert">{receiptError}</p>}
      {loading ? <p className="ledger-empty" role="status">Loading payment history...</p> : error ? <div className="ledger-empty ledger-error" role="alert">{error}<button className="action-secondary" onClick={refresh}>Retry</button></div> : !result?.data.length ? <div className="ledger-empty"><Receipt size={32} /><h2>No payments found</h2><p>{Object.entries(filters).some(([key, value]) => key !== "page" && value) ? "Try adjusting your filters." : "Recorded rent payments will appear here."}</p></div> : <div className="rent-ledger-list">{result.data.map(payment => <article className="rent-ledger-row" key={payment._id}>
        <div className="rent-ledger-person"><h2>{payment.tenantName}</h2><p>{payment.houseName} · Room {payment.roomNumber || "—"}</p><small>{payment.month && payment.year ? new Date(payment.year, payment.month - 1).toLocaleDateString(undefined, { month: "long", year: "numeric" }) : "Rent payment"}</small></div>
        <div className="rent-ledger-date"><span>{payment.date ? new Date(payment.date).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "—"}</span><small>{payment.method === "manual" ? "Manual payment" : "Online payment"}</small></div>
        <div className="rent-ledger-amount"><strong>{formatCurrency(payment.amount, payment.currency)}</strong><span className={`ledger-badge ledger-badge--${payment.status}`}>{statuses[payment.status]}</span></div>
        <div className="rent-ledger-receipt">{payment.status === "succeeded" ? <button className="action-secondary" disabled={!!busy} aria-label={`Download receipt for ${payment.tenantName}`} onClick={() => receipt(payment._id)}><Download size={14} />{busy === payment._id ? "Downloading..." : "Receipt"}</button> : <span className="ledger-hint">Receipt after payment</span>}</div>
      </article>)}</div>}
      <LedgerPagination pagination={result?.pagination} loading={loading} onPage={page => setFilters(previous => ({ ...previous, page }))} />
    </section>
  </div>;
}
