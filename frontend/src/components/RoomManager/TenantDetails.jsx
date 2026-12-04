import tenantApi from "../../api/tenantApi";
import AddTenantModal from "./AddTenantModal";
import "./TenantDetails.css";
import { useState } from "react";
import { UserRound, UserPlus, LogOut, Mail, Phone, CalendarDays, KeyRound } from "lucide-react";
import { toast } from "react-toastify";
import Modal from "../global/Modal";
const date = value => value ? new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "Not provided";
export default function TenantDetails({ houseId, roomInfo, setTenant, tenant }) {
  const [adding, setAdding] = useState(false), [busy, setBusy] = useState(false);
  async function moveOut() {
    if (busy || !window.confirm("Move this tenant out? The room will become vacant. Their account will show that they have been moved out, and their history and receipts will remain available.")) return;
    setBusy(true);
    const result = await tenantApi.deleteTenant(tenant._id);
    if (result.success) { toast.success(result.message || "Tenant moved out successfully"); setTenant(null); } else toast.error(result.message);
    setBusy(false);
  }
  return <section className="tenantDetailsContainer">
    <div className="surface-heading"><span><UserRound size={18} /></span><div><h2>Tenant</h2><p>{tenant ? "Current tenancy and contact details." : "Give this space a new beginning."}</p></div></div>
    {tenant ? <>
      <div className="tenant-profile"><span>{tenant.firstName?.[0]}{tenant.lastName?.[0]}</span><div><h3>{tenant.firstName} {tenant.lastName}</h3><p>{tenant.tenantUserId ? "Tenant portal connected" : "Awaiting tenant signup"}</p></div><span className="room-status">Active</span></div>
      <dl className="tenant-contact-list"><div><dt><Mail size={14} />Email</dt><dd><a href={`mailto:${tenant.email}`}>{tenant.email}</a></dd></div><div><dt><Phone size={14} />Phone</dt><dd>{tenant.phoneNumber || tenant.phone || "Not provided"}</dd></div><div><dt><CalendarDays size={14} />Move-in date</dt><dd>{date(tenant.moveInDate)}</dd></div><div><dt><CalendarDays size={14} />Date of birth</dt><dd>{date(tenant.dob)}</dd></div></dl>
      {tenant.inviteToken && <div className="tenant-invitation"><div><KeyRound size={16} /><span>Tenant invitation</span><code className="inviteCode">{tenant.inviteToken}</code></div><p>{tenant.tenantUserId ? "This invitation is linked to the tenant account." : "Share this code privately. The tenant must sign up with the email above."}</p></div>}
      <div className="tenant-move-out"><p>End the tenancy while keeping their rent history.</p><button className="action-secondary" disabled={busy} onClick={moveOut}><LogOut size={14} />{busy ? "Moving out..." : "Move out"}</button></div>
    </> : <div className="tenant-empty-state"><span><UserPlus size={26} /></span><h3>No tenant currently</h3><p>Add a tenant to create their invitation and start tracking rent for this room.</p><button className="action-primary" onClick={() => setAdding(true)}><UserPlus size={15} />Add Tenant</button></div>}
    {adding && <Modal isOpen onClose={() => setAdding(false)} title="Add tenant" subtitle={`Start a new tenancy for room ${roomInfo.roomNumber}`}><AddTenantModal setTenant={setTenant} houseId={houseId} roomInfo={roomInfo} closeAddTenantModal={() => setAdding(false)} /></Modal>}
  </section>;
}
