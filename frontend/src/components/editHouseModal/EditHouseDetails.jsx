import { useState } from "react";
import { Building2, House, Pencil, SlidersHorizontal, Check, X } from "lucide-react";
import { toast } from "react-toastify";
import houseApi from "../../api/houseApi";
import "./EditHouseDetails.css";

export default function EditHouseDetails({ houseDetails, editHouseField }) {
  const [editing, setEditing] = useState("");
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const labels = { name: "Property name", address: "Address" };
  function start(field) { setEditing(field); setDraft(houseDetails[field] || ""); setError(""); }
  function cancel() { if (!busy) { setEditing(""); setError(""); } }
  async function save(field, value) {
    if (busy) return;
    const next = value.trim();
    if (!next) { setError(`${labels[field] || "Property type"} cannot be empty`); return; }
    setBusy(true); setError("");
    const result = await houseApi.updateHouse(houseDetails._id, { [field]: next });
    if (result.success) { editHouseField(houseDetails._id, field, result.data[field]); setEditing(""); toast.success("Property updated"); }
    else setError(result.message);
    setBusy(false);
  }
  return <section className="edit-house-details" aria-busy={busy}>
    <div className="surface-heading"><span><SlidersHorizontal size={18} /></span><div><h2>Property details</h2><p>Keep the essentials up to date.</p></div></div>
    {Object.entries(labels).map(([field, label]) => <div key={field} className="property-detail-row">
      {editing === field ? <form onSubmit={e => { e.preventDefault(); save(field, draft); }} className="property-inline-form">
        <label htmlFor={`property-edit-${field}`}>{label}</label>
        <input id={`property-edit-${field}`} autoFocus value={draft} disabled={busy} onChange={e => setDraft(e.target.value)}
          onKeyDown={e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cancel(); } }} />
        <div><button className="action-primary" disabled={busy} type="submit"><Check size={14} />{busy ? "Saving..." : `Save ${label}`}</button><button className="action-secondary" type="button" disabled={busy} onClick={cancel}><X size={14} />Cancel</button></div>
      </form> : <><div><p>{label}</p><strong>{houseDetails[field]}</strong></div><button className="property-edit-button" disabled={busy} onClick={() => start(field)} aria-label={`Edit ${label}`}><Pencil size={15} /></button></>}
    </div>)}
    <div className="property-type-control"><p>Property type</p><div role="group" aria-label="Property type">
      {[["apartment", "Apartment", Building2], ["house", "House", House]].map(([type, label, Icon]) => <button key={type} aria-pressed={houseDetails.type === type} disabled={busy || !!editing} onClick={() => { if (houseDetails.type !== type) save("type", type); }}><Icon size={17} />{label}{houseDetails.type === type && <Check size={14} />}</button>)}
    </div><span>A house supports one room. Apartments support multiple rooms.</span></div>
    {error && <p className="property-detail-error" role="alert">{error}</p>}
  </section>;
}
