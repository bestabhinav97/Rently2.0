import { useContext, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Wrench, Plus, RefreshCw, ArrowUpRight, MessageSquare, ImagePlus } from "lucide-react";
import AuthContext from "../../context/AuthContext/AuthContext";
import { request, json, API_BASE } from "../../api/client";
import useLedger from "../../hooks/useLedger";
import Modal from "../../components/global/Modal";
import LedgerPagination from "../../components/global/LedgerPagination";
import "../RentHistory/ledger.css";
const statuses = { open: "Open", "in-progress": "In progress", resolved: "Resolved" };
const categories = { plumbing: "Plumbing", electrical: "Electrical", heating: "Heating / cooling", appliance: "Appliance", other: "Other" };
const when = value => new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
const badge = status => <span className={`ledger-badge ledger-badge--${status}`}>{statuses[status] || status}</span>;
function NewRequest({ residence, onClose, onCreated }) {
  const [form, setForm] = useState({ title: "", category: "plumbing", priority: "normal", description: "" });
  const [files, setFiles] = useState([]), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const photoUrls = useRef(new Set());
  useEffect(() => { const urls = photoUrls.current; return () => urls.forEach(url => URL.revokeObjectURL(url)); }, []);
  function select(event) {
    const selected = [...event.target.files];
    if (selected.length > 3 || selected.some(file => file.size > 5 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type))) {
      setError("Choose up to 3 JPG, PNG or WEBP photos, each no larger than 5 MB."); event.target.value = ""; return;
    }
    files.forEach(photo => { URL.revokeObjectURL(photo.url); photoUrls.current.delete(photo.url); });
    setFiles(selected.map(file => { const url = URL.createObjectURL(file); photoUrls.current.add(url); return { file, name: file.name, url }; })); setError("");
  }
  async function submit(event) {
    event.preventDefault(); if (busy) return;
    setBusy(true); setError("");
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => body.append(key, value));
    files.forEach(({ file }) => body.append("photos", file));
    const response = await request("/maintenance", { method: "POST", body });
    setBusy(false);
    if (response.success) onCreated(response.data._id);
    else setError(response.message);
  }
  const change = event => setForm({ ...form, [event.target.name]: event.target.value });
  return <Modal isOpen onClose={() => !busy && onClose()} title="New maintenance request" subtitle={`${residence?.houseName || "Your property"} · Room ${residence?.roomNumber || ""}`} className="maintenance-modal"><form className="ledger-form" onSubmit={submit}>
    <label>Title<input name="title" value={form.title} onChange={change} required maxLength={120} placeholder="For example, kitchen tap is leaking" /></label>
    <div className="ledger-form-pair"><label>Category<select aria-label="Category" name="category" value={form.category} onChange={change}>{Object.entries(categories).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label><label>Priority<select aria-label="Priority" name="priority" value={form.priority} onChange={change}><option value="low">Low</option><option value="normal">Normal</option><option value="urgent">Urgent</option></select></label></div>
    <label>Description<textarea name="description" value={form.description} onChange={change} required maxLength={4000} rows={5} placeholder="Describe the issue, where it is, and when it started." /></label>
    <p className="ledger-hint">For immediate danger, contact your local emergency services. Maintenance requests are reviewed by your landlord.</p>
    <label className="maintenance-upload"><ImagePlus size={20} /><span>Attach photos <small>Optional · up to 3 images, 5 MB each</small></span><input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={select} disabled={busy} aria-label="Attach photos" /></label>
    {!!files.length && <div className="maintenance-photos">{files.map((photo, i) => <figure key={photo.url}><img src={photo.url} alt={photo.name} /><button type="button" className="action-secondary" disabled={busy} onClick={() => { URL.revokeObjectURL(photo.url); setFiles(files.filter((_, index) => i !== index)); }}>Remove photo {i + 1}</button></figure>)}</div>}
    {error && <p className="ledger-error" role="alert">{error}</p>}
    <div className="ledger-form-actions"><button type="button" className="action-secondary" disabled={busy} onClick={onClose}>Cancel</button><button className="action-primary" disabled={busy}>{busy ? "Submitting..." : "Submit request"}</button></div>
  </form></Modal>;
}
function RequestDetail({ id, landlord, onClose, onChanged }) {
  const [detail, setDetail] = useState(null), [loading, setLoading] = useState(true), [error, setError] = useState("");
  const [status, setStatus] = useState("open"), [body, setBody] = useState(""), [busy, setBusy] = useState(false), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    request(`/maintenance/${id}`).then(response => {
      if (!active) return;
      if (response.success) { setDetail(response); setStatus(response.data.status); onChanged(); }
      else setError(response.message);
      setLoading(false);
    });
    return () => { active = false; };
  }, [id, attempt, onChanged]);
  async function mutate(path, payload) {
    if (busy) return;
    setBusy(true); setError("");
    const response = await request(`/maintenance/${id}/${path}`, json(path === "status" ? "PATCH" : "POST", payload));
    setBusy(false);
    if (response.success) { setDetail(response); setStatus(response.data.status); if (path === "comments") setBody(""); onChanged(); }
    else setError(response.message);
  }
  const doc = detail?.data;
  return <Modal isOpen onClose={() => !busy && onClose()} title={doc?.title || "Maintenance request"} subtitle={doc && `${doc.snapshot.houseName} · Room ${doc.snapshot.roomNumber}`} className="maintenance-modal">
    {loading ? <p role="status">Loading request...</p> : <>
      {error && <p className="ledger-error" role="alert">{error}</p>}
      <div className="maintenance-detail-toolbar"><div>{doc && <>{badge(doc.status)}<span className={`ledger-priority ledger-priority--${doc.priority}`}>{doc.priority} priority</span></>}</div><button className="action-secondary" disabled={busy} onClick={() => { setLoading(true); setError(""); setAttempt(n => n + 1); }}><RefreshCw size={14} />Refresh request</button></div>
      {doc && <>
        <dl className="maintenance-meta"><div><dt>Reported by</dt><dd>{doc.snapshot.tenantName}</dd></div><div><dt>Category</dt><dd>{categories[doc.category]}</dd></div><div><dt>Submitted</dt><dd>{when(doc.createdAt)}</dd></div>{doc.resolvedAt && <div><dt>Resolved</dt><dd>{when(doc.resolvedAt)}</dd></div>}</dl>
        <p className="maintenance-description">{doc.description}</p>
        {!!doc.photos.length && <div className="maintenance-photos">{doc.photos.map(photo => <figure key={photo._id}><a href={`${API_BASE}/maintenance/${id}/photos/${photo._id}`} target="_blank" rel="noreferrer"><img src={`${API_BASE}/maintenance/${id}/photos/${photo._id}`} alt={photo.name} onError={event => { event.currentTarget.alt = `Photo unavailable: ${photo.name}`; }} /><figcaption>{photo.name}<ArrowUpRight size={12} /></figcaption></a></figure>)}</div>}
        {landlord && <form className="maintenance-status-form ledger-form" onSubmit={event => { event.preventDefault(); mutate("status", { status, version: doc.__v }); }}><label>Request status<select aria-label="Request status" value={status} onChange={event => setStatus(event.target.value)} disabled={busy}>{Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label><button className="action-primary" disabled={busy || status === doc.status}>{busy ? "Saving..." : "Update status"}</button></form>}
        <h3 className="maintenance-activity-heading"><MessageSquare size={18} />Activity & messages</h3>
        <ol className="maintenance-activity">{doc.updates.map(entry => <li key={entry._id}><div><strong>{entry.authorName}</strong><span>{entry.authorRole} · {when(entry.createdAt)}</span></div><p className={entry.kind !== "comment" ? "maintenance-event" : ""}>{entry.body}</p></li>)}</ol>
        {detail.canComment ? <form className="ledger-form" onSubmit={event => { event.preventDefault(); mutate("comments", { body }); }}><label>Message<textarea value={body} onChange={event => setBody(event.target.value)} required maxLength={2000} rows={3} placeholder="Share an update or ask a question..." disabled={busy} /></label><button className="action-primary" disabled={busy || !body.trim()}>{busy ? "Sending..." : "Send message"}</button></form> : <p className="ledger-notice">You have been moved out. You can still view this request and its messages.</p>}
      </>}
    </>}
  </Modal>;
}
export default function Maintenance() {
  const { userData } = useContext(AuthContext), landlord = userData?.role === "landlord";
  const [params, setParams] = useSearchParams(), [creating, setCreating] = useState(false);
  const [filters, setFilters] = useState({ status: "", priority: "", houseId: "", search: "", page: 1 });
  const roomId = params.get("roomId") || "", id = params.get("request") || "";
  const { result, loading, error, refresh } = useLedger("/maintenance", { ...filters, roomId });
  const change = (key, value) => setFilters(previous => ({ ...previous, [key]: value, page: 1 }));
  function open(requestId) { const next = new URLSearchParams(params); if (requestId) next.set("request", requestId); else next.delete("request"); setParams(next); }
  function reset() { setFilters({ status: "", priority: "", houseId: "", search: "", page: 1 }); const next = new URLSearchParams(params); next.delete("roomId"); setParams(next); }
  return <div className="ledger-page">
    <div className="ledger-heading"><div><p className="ledger-eyebrow">PROPERTY CARE</p><h1><Wrench size={26} />Maintenance requests</h1><p>{landlord ? "Track repairs, coordinate with tenants and keep every update in one place." : "Report an issue in your room and follow its progress."}</p></div><div className="ledger-heading-actions"><button className="action-secondary" onClick={refresh} disabled={loading}><RefreshCw size={16} />Refresh</button>{!landlord && result?.canCreate && <button className="action-primary" onClick={() => setCreating(true)}><Plus size={16} />New request</button>}</div></div>
    <div className="ledger-summary">{Object.entries(statuses).map(([key, label]) => <button key={key} className={`ledger-summary-card ${filters.status === key ? "is-selected" : ""}`} aria-pressed={filters.status === key} onClick={() => change("status", filters.status === key ? "" : key)}><span>{label}</span><strong>{result?.summary[key] || 0}</strong><small>{key === "open" ? "Awaiting review" : key === "in-progress" ? "Repairs underway" : "Completed requests"}</small></button>)}</div>
    {!landlord && result && !result.canCreate && <p className="ledger-notice">An active tenancy is required to submit a new request. Your past requests and messages remain available here.</p>}
    <section className="ledger-panel" aria-label="Maintenance request list">
      <div className="ledger-filters"><label className="ledger-search">Search requests<input type="search" value={filters.search} onChange={event => change("search", event.target.value)} placeholder="Issue, property, tenant or room" maxLength={120} /></label><label>Status<select aria-label="Status" value={filters.status} onChange={event => change("status", event.target.value)}><option value="">All statuses</option>{Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label><label>Priority<select aria-label="Priority" value={filters.priority} onChange={event => change("priority", event.target.value)}><option value="">All priorities</option><option value="urgent">Urgent</option><option value="normal">Normal</option><option value="low">Low</option></select></label>{landlord && <label>Property<select aria-label="Property" value={filters.houseId} onChange={event => change("houseId", event.target.value)}><option value="">All properties</option>{result?.properties.map(house => <option key={house._id} value={house._id}>{house.name}</option>)}</select></label>}<button className="action-secondary" onClick={reset}>Reset filters{roomId ? " / room" : ""}</button></div>
      {roomId && <p className="ledger-hint ledger-room-filter">Showing requests for the selected room.</p>}
      {loading ? <p className="ledger-empty" role="status">Loading requests...</p> : error ? <div className="ledger-empty ledger-error" role="alert">{error}<button className="action-secondary" onClick={refresh}>Retry</button></div> : !result?.data.length ? <div className="ledger-empty"><Wrench size={32} /><h2>No maintenance requests</h2><p>{filters.search || filters.status || filters.priority || filters.houseId || roomId ? "Try adjusting your filters." : landlord ? "Requests submitted by your tenants will appear here." : "Submit a request when something needs attention."}</p></div> : <div className="maintenance-list">{result.data.map(doc => <article className="maintenance-row" key={doc._id}><span className="maintenance-row-icon"><Wrench size={20} /></span><div className="maintenance-row-main"><h2>{doc.title}</h2><p>{doc.snapshot.houseName} · Room {doc.snapshot.roomNumber}{landlord ? ` · ${doc.snapshot.tenantName}` : ""}</p><small>{categories[doc.category]} · Updated {when(doc.updatedAt)}</small></div><div className="maintenance-row-states">{badge(doc.status)}<span className={`ledger-priority ledger-priority--${doc.priority}`}>{doc.priority} priority</span></div><button className="action-secondary" aria-label={`View request: ${doc.title}`} onClick={() => open(doc._id)}>View request<ArrowUpRight size={14} /></button></article>)}</div>}
      <LedgerPagination pagination={result?.pagination} loading={loading} onPage={page => setFilters(previous => ({ ...previous, page }))} />
    </section>
    {creating && <NewRequest residence={result?.residence} onClose={() => setCreating(false)} onCreated={requestId => { setCreating(false); refresh(); open(requestId); }} />}
    {id && <RequestDetail key={id} id={id} landlord={landlord} onClose={() => open("")} onChanged={refresh} />}
  </div>;
}
