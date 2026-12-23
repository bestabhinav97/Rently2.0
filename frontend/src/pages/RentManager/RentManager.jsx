import { PageHeader, Status } from "../../components/global/RentalUI";
import { useEffect, useState, useRef } from "react";
import { useParams, useLocation, useSearchParams, Link } from "react-router-dom";
import { toast } from "react-toastify";
import rentApi from "../../api/rentApi";
import Modal from "../../components/global/Modal";
import { formatCurrency } from "../../utils/currency";
import "./RentManager.css";
export default function RentManager() {
  const { houseId } = useParams();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const tenantId = params.get("tenant") || location.state?.tenantId;
  const [tenants, setTenants] = useState([]);
  const selectedTenant = tenants.find(tenant => tenant._id === tenantId);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [bill, setBill] = useState(null);
  const [form, setForm] = useState({ amount: "", date: "", notes: "" });
  const selectedRef = useRef(tenantId);
  useEffect(() => { selectedRef.current = tenantId; }, [tenantId]);
  useEffect(() => {
    let active = true;
    async function load() {
      const tenantsRes = await rentApi.getTenantsByHouseId(houseId);
      const rentRes = tenantId ? await rentApi.getTenantRentRecords(tenantId) : { success: true, data: [] };
      if (!active) return;
      if (!tenantsRes.success || !rentRes.success) setError(tenantsRes.message || rentRes.message);
      else { setTenants(tenantsRes.data); setRecords(rentRes.data); setError(""); }
      setLoading(false);
    }
    load();
    return () => { active = false; };
  }, [houseId, tenantId, attempt]);
  async function generate() {
    if (!selectedTenant || busy) return;
    setBusy(true);
    const res = await rentApi.generateRentRecords(selectedTenant._id);
    if (res.success) { toast.success(res.message); setAttempt(a => a + 1); }
    else toast.error(res.message);
    setBusy(false);
  }
  async function update(record, amount, date, notes) {
    if (busy) return false;
    setBusy(true);
    const status = amount === record.rentAmount ? "paid" : amount > 0 ? "partial" : "pending";
    const res = await rentApi.updateRentPaymentStatus(record._id, status, amount, amount ? date : null, notes);
    if (res.success) {
      if (selectedRef.current === String(res.data.tenantId._id || res.data.tenantId)) setRecords(prev => prev.map(r => r._id === record._id ? res.data : r));
      toast.success("Payment record updated");
    } else toast.error(res.message);
    setBusy(false);
    return res.success;
  }
  function editPayment(record) { setBill(record); setForm({ amount: String(record.amountPaid), date: (record.paidDate || new Date().toISOString()).slice(0,10), notes: record.notes || "" }); }
  async function save(event) {
    event.preventDefault();
    const amount = Number(form.amount);
    if (form.amount === "" || !Number.isFinite(amount) || amount < 0 || amount > bill.rentAmount) { toast.error("Enter an amount between zero and the bill total"); return; }
    if (await update(bill, amount, form.date, form.notes)) setBill(null);
  }
  async function remind(record, method) {
    if (busy) return;
    setBusy(true);
    const res = await rentApi.sendReminder(record._id, method);
    if (res.success) { window.location.assign(res.data.url); toast.info("Reminder draft opened. Send it from your email or messaging app."); }
    else toast.error(res.message);
    setBusy(false);
  }
  return <div className="rent-manager-container"><Link to={`/properties/${houseId}`}>Back to property</Link><PageHeader title="Rent management" />
    {error && <p role="alert">{error} <button onClick={() => { setLoading(true); setAttempt(a => a + 1); }}>Retry</button></p>}
    {loading && <p role="status">Loading rent records...</p>}
    <div className="rent-manager-content"><section className="tenant-selection-section"><h2>Select tenant</h2>{!loading && !tenants.length && <p>No active tenants. Add a tenant from a room to start tracking rent.</p>}<div className="tenant-list">{tenants.map(tenant => <button key={tenant._id} disabled={busy} className={`tenant-card ${tenant._id === tenantId ? "active" : ""}`} onClick={() => { setLoading(true); setParams({ tenant: tenant._id }); }}><span className="tenant-name">{tenant.firstName} {tenant.lastName}</span><span className="tenant-email">{tenant.email}</span><span className="tenant-room">Room {tenant.roomId?.roomNumber}</span></button>)}</div></section>
    {selectedTenant ? <section className="rent-records-section"><div className="rent-header"><h2>Rent records for {selectedTenant.firstName} {selectedTenant.lastName}</h2><button className="generate-btn" disabled={busy} onClick={generate}>{busy ? "Working..." : "Extend rent schedule"}</button></div>
      {!loading && !records.length && <p>No rent records. Extend the rent schedule to create them.</p>}
      {!!records.length && <div className="rent-records-table"><table><thead><tr>{["Period","Rent","Due date","Paid","Status","Actions"].map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>{records.map(record => <tr key={record._id}><td>{new Date(Date.UTC(record.year,record.month-1,1)).toLocaleDateString("en-IN",{month:"long",year:"numeric",timeZone:"UTC"})}</td><td>{formatCurrency(record.rentAmount)}</td><td>{new Date(record.dueDate).toLocaleDateString()}</td><td>{formatCurrency(record.amountPaid)}</td><td><Status value={record.status} /></td><td className="actions-cell"><button className="action-btn paid-btn" disabled={busy || record.status === "paid"} onClick={() => update(record,record.rentAmount,new Date().toISOString(),record.notes)}>Mark paid</button><button className="action-btn pending-btn" disabled={busy} onClick={() => editPayment(record)}>Edit payment</button><button className="action-btn email-btn" disabled={busy || record.status === "paid"} onClick={() => remind(record,"email")}>Email draft</button><button className="action-btn phone-btn" disabled={busy || record.status === "paid"} onClick={() => remind(record,"phone")}>SMS draft</button></td></tr>)}</tbody></table></div>}
    </section> : !loading && !!tenants.length && <p>Select a tenant to view their rent schedule.</p>}</div>
    <Modal isOpen={!!bill} onClose={() => { if (!busy) setBill(null); }} title="Record a payment"><form className="modal-form" onSubmit={save}>
      <label htmlFor="amountPaid">Amount paid (INR)</label><input id="amountPaid" type="number" min="0" max={bill?.rentAmount} step="0.01" required value={form.amount} onChange={e => setForm(f => ({ ...f, amount:e.target.value }))} />
      <label htmlFor="paidDate">Payment date</label><input id="paidDate" type="date" required={Number(form.amount)>0} value={form.date} onChange={e => setForm(f => ({ ...f, date:e.target.value }))} />
      <label htmlFor="paymentNotes">Notes</label><textarea id="paymentNotes" maxLength={2000} value={form.notes} onChange={e => setForm(f => ({ ...f, notes:e.target.value }))} /><button className="modal-submit-btn" disabled={busy}>Save payment</button>
    </form></Modal>
  </div>;
}
