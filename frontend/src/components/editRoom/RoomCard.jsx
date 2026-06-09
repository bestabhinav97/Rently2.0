import "./RoomCard.css";
import { useNavigate } from "react-router-dom";
import { formatCurrency } from "../../utils/currency";

function RoomCard({ room, houseDetails }) {
  const navigate = useNavigate();

  return (
    <div className="room-card">
      <p className="room-card__number">Room {room.roomNumber}</p>
      <p className="room-card__rent">
        {formatCurrency(room.roomRent)}
        <span>/ mo</span>
      </p>
      <p className="room-card__number">STATUS: {room.roomStatus}</p>
      {room.roomNotes && <p className="room-card__notes">{room.roomNotes}</p>}
      <button
        className="manage-room-btn"
        onClick={() =>
          navigate(`/properties/${houseDetails._id}/rooms/${room._id}`, {
            state: { returnToHouse: houseDetails._id },
          })
        }
      >
        Manage room
      </button>
    </div>
  );
}

export default RoomCard;
