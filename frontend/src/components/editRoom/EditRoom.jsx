import "./editRoom.css";
import RoomList from "./RoomList";
import EditRoomOption from "./EditRoomOption";

function EditRoom({ houseDetails, addRoom, rooms }) {
  return (
    <div className="edit-room-div">
      <EditRoomOption
        houseDetails={houseDetails}
        addRoom={addRoom}
        rooms={rooms}
      />
      <RoomList rooms={rooms} houseDetails={houseDetails} />
    </div>
  );
}

export default EditRoom;
