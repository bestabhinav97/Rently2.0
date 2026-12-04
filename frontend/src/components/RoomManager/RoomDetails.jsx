import { useState } from "react";
import { DoorOpen, Pencil, Check, X } from "lucide-react";
import "./roomDetails.css";
import houseApi from "../../api/houseApi";
import { toast } from "react-toastify";
import { formatCurrency } from "../../utils/currency";
export default function RoomDetails({ roomInfo, tenant, onUpdate }) {
  const [editing, setEditing] = useState("");
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const labels = { roomNumber: "Room number", roomRent: "Room rent", roomNotes: "Room notes" };
  async function save(field) {
    if (busy) return;
    if (field === "roomNumber" && !draft.trim()) { setError("Room number cannot be empty"); return; }
    if (field === "roomRent" && (draft === "" || !Number.isFinite(Number(draft)) || Number(draft) < 0)) { setError("Enter a valid nonnegative rent"); return; }
    setBusy(true); setError("");
    const result = await houseApi.updateRoom(roomInfo._id, { [field]: field === "roomRent" ? Number(draft) : draft.trim() });
    if (result.success) { onUpdate(result.data); setEditing(""); toast.success("Room updated"); } else setError(result.message);
    setBusy(false);
  }
  return <section className="room-details-panel" aria-busy={busy}>
    <div className="surface-heading"><span><DoorOpen size={18} /></span><div><h2>Room details</h2><p>The essentials for this space.</p></div></div>
    {Object.entries(labels).map(([field, label]) => <div className="room-detail-row" key={field}>{editing === field ? <form className="room-inline-form" onKeyDown={event => { if (event.key === "Escape" && !busy) { event.preventDefault(); setEditing(""); setError(""); } }} onSubmit={event => { event.preventDefault(); save(field); }}>
      <label htmlFor={`edit-${field}`}>{label}</label>
      {field === "roomNotes" ? <textarea id={`edit-${field}`} rows={3} autoFocus value={draft} disabled={busy} onChange={e => setDraft(e.target.value)} /> : <input id={`edit-${field}`} type={field === "roomRent" ? "number" : "text"} step={field === "roomRent" ? "0.01" : undefined} min={field === "roomRent" ? "0" : undefined} autoFocus value={draft} disabled={busy} onChange={e => setDraft(e.target.value)} />}
      <div><button className="action-primary" type="submit" disabled={busy} aria-label={`Save ${label.toLowerCase()}`}><Check size={14} />{busy ? "Saving..." : "Save"}</button><button className="action-secondary" type="button" disabled={busy} onClick={() => { setEditing(""); setError(""); }}><X size={14} />Cancel</button></div>
    </form> : <><div><p>{label}{field === "roomRent" && <span> / month</span>}</p><strong className={field === "roomNotes" ? "room-note-value" : undefined}>{field === "roomRent" ? formatCurrency(roomInfo[field]) : roomInfo[field] || "No notes added"}</strong></div><button className="room-detail-edit" disabled={busy} aria-label={`Edit ${label.toLowerCase()}`} onClick={() => { setEditing(field); setDraft(String(roomInfo[field] ?? "")); setError(""); }}><Pencil size={15} /></button></>}</div>)}
    <div className="room-detail-status"><span>Room status</span><span className={`room-status ${!tenant ? "room-status--vacant" : ""}`}>{tenant ? "Occupied" : "Vacant"}</span></div>
    {error && <p className="room-edit-error" role="alert">{error}</p>}
  </section>;
}
