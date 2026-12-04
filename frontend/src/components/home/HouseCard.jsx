import { API_BASE } from "../../api/client";
import { Building2, House, MapPin, ArrowUpRight, Trash2 } from "lucide-react";
import "./houseCard.css";
import houseApi from "../../api/houseApi";
import { toast } from "react-toastify";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Modal from "../global/Modal";
import EditHouseModal from "../editHouseModal/EditHouseModal";

export default function HouseCard({ houseId, houseDetails, deleteHouse, editHouseField }) {
  const navigate = useNavigate();
  const { houseId: routeHouseId } = useParams();
  const editModalState = routeHouseId === houseId;
  const [rooms, setRooms] = useState([]);
  const [roomLoading, setRoomLoading] = useState(true);
  const [roomError, setRoomError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [images, setImages] = useState(houseDetails.images || []);
  const roomCount = houseDetails.rooms || 0;
  const occupied = houseDetails.tenantCount || 0;
  const occupancy = roomCount ? Math.min(100, Math.round(occupied / roomCount * 100)) : 0;
  const isApartment = houseDetails.type === "apartment";
  const PropertyIcon = isApartment ? Building2 : House;

  useEffect(() => {
    if (!editModalState) return;
    let active = true;
    async function load() {
      setRoomLoading(true);
      const res = await houseApi.getRooms(houseId);
      if (!active) return;
      if (res.success) { setRooms(res.data); setRoomError(""); }
      else setRoomError(res.message);
      setRoomLoading(false);
    }
    load();
    return () => { active = false; };
  }, [houseId, editModalState, attempt]);

  function addRoom(newRoom) {
    setRooms(previous => [...previous, newRoom]);
    editHouseField(houseId, "rooms", rooms.length + 1);
  }
  async function onDelete() {
    if (busy || !window.confirm("Delete this property and its rooms? Room documents will be removed. Current tenants will be moved out, and their accounts, payment history and receipts will be preserved.")) return;
    setBusy(true);
    const res = await houseApi.deleteHouse(houseId);
    if (res.success) { toast.success(res.message); deleteHouse(houseId); }
    else { toast.error(res.message); setBusy(false); }
  }
  return <>
    <article className="property-row" aria-label={houseDetails.name}>
      <div className="property-identity">
        <div className={`property-thumbnail ${isApartment ? "property-thumbnail-apartment" : "property-thumbnail-house"}`}>
          {images[0] && !imageError ? <img src={`${API_BASE}${images[0]}`} alt="" onError={() => setImageError(true)} /> : <PropertyIcon size={25} aria-hidden="true" />}
        </div>
        <div className="property-identity-text"><h3><button className="property-name-link" onClick={() => navigate(`/properties/${houseId}`)}>{houseDetails.name}</button></h3><p><MapPin size={13} aria-hidden="true" /><span>{houseDetails.address}</span></p></div>
      </div>
      <div className="property-type"><span className={`property-type-badge ${isApartment ? "is-apartment" : "is-house"}`}>{isApartment ? "Apartment" : "House"}</span></div>
      <div className="property-room-total"><strong>{roomCount}</strong><span className="property-mobile-label">{roomCount === 1 ? "room" : "rooms"}</span></div>
      <div className="property-occupancy"><div><strong>{occupied}</strong><span> / {roomCount} occupied</span></div><div className="property-occupancy-track" aria-hidden="true"><span style={{ width: `${occupancy}%` }} /></div></div>
      <div className="property-actions">
        <button className="property-manage-button" onClick={() => navigate(`/properties/${houseId}`)}>Manage <ArrowUpRight size={14} aria-hidden="true" /></button>
        <button className="property-rent-button" onClick={() => navigate(`/properties/${houseId}/rent`)}>Rent manager</button>
        <button className="property-delete-button" aria-label={`Delete property ${houseDetails.name}`} title="Delete property" disabled={busy} onClick={onDelete}><Trash2 size={16} aria-hidden="true" /></button>
      </div>
    </article>
    {editModalState && <Modal isOpen onClose={() => navigate("/properties")} title="Manage property" subtitle="Property details, photos and room management" className="property-management-modal">
      {roomLoading ? <p className="page-state" role="status">Loading property...</p> : roomError ? <p role="alert">{roomError} <button onClick={() => setAttempt(a => a + 1)}>Retry</button></p> : <EditHouseModal houseDetails={houseDetails} editHouseField={editHouseField} rooms={rooms} addRoom={addRoom} images={images} setImages={next => { setImages(next); setImageError(false); editHouseField(houseId, "images", next); }} />}
    </Modal>}
  </>;
}
