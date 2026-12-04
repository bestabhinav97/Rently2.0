import { useNavigate, useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { ArrowLeft, DoorOpen, Wallet, Users, Trash2, ArrowUpRight } from "lucide-react";
import { toast } from "react-toastify";
import houseApi from "../../api/houseApi";
import tenantApi from "../../api/tenantApi";
import { formatCurrency } from "../../utils/currency";
import RoomDetails from "../../components/RoomManager/RoomDetails";
import TenantDetails from "../../components/RoomManager/TenantDetails";
import LivingWith from "../../components/RoomManager/LivingWith";
import RoomDocuments from "../../components/RoomManager/RoomDocuments";
import "./RoomManager.css";
export default function RoomManager() {
  const navigate = useNavigate();
  const { houseId, roomId } = useParams();
  const [roomInfo, setRoomInfo] = useState(null), [property, setProperty] = useState(null);
  const [tenant, setTenant] = useState(null), [loading, setLoading] = useState(true);
  const [error, setError] = useState(""), [attempt, setAttempt] = useState(0), [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const [room, houses] = await Promise.all([houseApi.fetchRoomInfo(houseId, roomId), houseApi.getHouse()]);
      if (!active) return;
      if (!room.success) { setError(room.message); setLoading(false); return; }
      const occupant = room.data.tenantId ? await tenantApi.fetchTenantById(room.data.tenantId) : null;
      if (!active) return;
      if (occupant && !occupant.success) setError(occupant.message);
      else { setRoomInfo(room.data); setProperty(houses.success ? houses.data.find(house => house._id === houseId) : null); setTenant(occupant?.data || null); setError(""); }
      setLoading(false);
    }
    load();
    return () => { active = false; };
  }, [houseId, roomId, attempt]);
  function updateTenant(next) {
    setTenant(next);
    setRoomInfo(room => ({ ...room, tenantId: next?._id || null, roomStatus: next ? "occupied" : "vacant" }));
  }
  async function deleteRoom() {
    if (busy || !window.confirm("Delete this room and its documents? Any current tenant will be moved out. Tenant accounts, payment history and receipts will be preserved.")) return;
    setBusy(true);
    const res = await houseApi.deleteRoom(roomId);
    if (res.success) { toast.success(res.message); navigate(`/properties/${houseId}`); }
    else { toast.error(res.message); setBusy(false); }
  }
  if (loading) return <p role="status" className="page-state">Loading room...</p>;
  if (error) return <div role="alert" className="page-state">{error} <button onClick={() => { setLoading(true); setAttempt(a => a + 1); }}>Retry</button> <Link to="/properties">Properties</Link></div>;
  return <div className="room-manager-page">
    <nav className="room-breadcrumb" aria-label="Room navigation"><Link to={`/properties/${houseId}`}><ArrowLeft size={15} />Back to property</Link><span>/</span><span>{property?.name || "Property"}</span></nav>
    <div className="room-page-heading"><div><p className="room-page-eyebrow">ROOM MANAGEMENT</p><div><h1>Room {roomInfo.roomNumber}</h1><span className={`room-status ${!tenant ? "room-status--vacant" : ""}`}>{tenant ? "Occupied" : "Vacant"}</span></div><p>{property?.address || "Manage room details, tenancy and documents in one place."}</p></div>
      <div className="room-heading-actions"><Link className="action-secondary" to={`/maintenance?roomId=${roomId}`}>Maintenance<ArrowUpRight size={14} /></Link><button className="action-primary" disabled={!tenant} title={!tenant ? "Add a tenant to track their rent" : undefined} onClick={() => navigate(`/properties/${houseId}/rent`, { state: { tenantId: tenant._id } })}><Wallet size={16} />Track rent<ArrowUpRight size={14} /></button></div>
    </div>
    <div className="room-summary"><div><span><Wallet size={18} /></span><div><p>Monthly base rent</p><strong>{formatCurrency(roomInfo.roomRent)}</strong></div></div><div><span><DoorOpen size={18} /></span><div><p>Current tenant</p><strong>{tenant ? `${tenant.firstName} ${tenant.lastName}` : "Ready for a new tenant"}</strong></div></div><div><span><Users size={18} /></span><div><p>Household size</p><strong>{tenant ? 1 + (tenant.livingWith?.length || 0) : 0}<small> {tenant && !tenant.livingWith?.length ? "person" : "people"}</small></strong></div></div></div>
    <div className="room-manager-grid"><div className="room-manager-column">
      <RoomDetails key={roomId} roomInfo={roomInfo} tenant={tenant} onUpdate={setRoomInfo} />
      <TenantDetails houseId={houseId} roomInfo={roomInfo} tenant={tenant} setTenant={updateTenant} />
      {tenant && <LivingWith key={tenant._id} tenant={tenant} setTenant={setTenant} />}
    </div><div className="room-manager-column"><RoomDocuments key={`documents-${roomId}`} roomId={roomId} /></div></div>
    <section className="room-manager-danger"><div><h2>Delete this room</h2><p>Room documents will be removed. Tenant payment history and receipts are preserved.</p></div><button className="action-danger" disabled={busy} onClick={deleteRoom}><Trash2 size={15} />{busy ? "Deleting..." : "Delete room"}</button></section>
  </div>;
}
