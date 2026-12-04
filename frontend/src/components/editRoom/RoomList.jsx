import RoomCard from "./RoomCard";
import "./roomList.css";

function RoomList({ rooms, houseDetails }) {
  return (
    <div className="room-list-container">
      {rooms && rooms.length > 0 ? (
        rooms.map((room, index) => (
          <RoomCard key={room._id || index} room={room} houseDetails={houseDetails} />
        ))
      ) : (
        <p className="no-room-error">No rooms yet — add one above.</p>
      )}
    </div>
  );
}

export default RoomList;
