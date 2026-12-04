import "./RoomCard.css";
import { DoorOpen, ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatCurrency } from "../../utils/currency";
export default function RoomCard({ room, houseDetails }) {
  const navigate = useNavigate();
  return <article className="room-card" aria-label={`Room ${room.roomNumber}`}>
    <div className="room-card-identity"><span><DoorOpen size={18} /></span><div><h3>Room {room.roomNumber}</h3><p>{room.roomNotes || "Room details, tenant and documents"}</p></div></div>
    <div className="room-card-rent"><strong>{formatCurrency(room.roomRent)}</strong><span>per month</span></div>
    <span className={`room-status ${room.roomStatus !== "occupied" ? "room-status--vacant" : ""}`}>{room.roomStatus === "occupied" ? "Occupied" : "Vacant"}</span>
    <button className="manage-room-btn" onClick={() => navigate(`/properties/${houseDetails._id}/rooms/${room._id}`, { state: { returnToHouse: houseDetails._id } })}>Manage room<ArrowUpRight size={14} /></button>
  </article>;
}
