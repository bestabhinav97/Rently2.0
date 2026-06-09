import "./editRoomOptions.css";
import AddRoomModal from "./AddRoomModal";
import { useState } from "react";
import Modal from "../global/Modal";

function EditRoomOption({ houseDetails, addRoom, rooms }) {
  const [addRoomModal, setAddRoomModal] = useState(false);

  const isHouseWithOneRoom =
    houseDetails.type === "house" && rooms.length === 1;

  return (
    <div className="edit-room-options-div">
      <p className="edit-room-options-div__heading">
        Rooms
        <span style={{ marginLeft: 6, fontWeight: 400, color: "#cbd5e1" }}>
          {rooms.length}
        </span>
      </p>

      {isHouseWithOneRoom && (
        <p className="room-limit-message">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          One room max for a house
        </p>
      )}

      <button
        className="room-option-btn add-btn"
        onClick={() => setAddRoomModal(true)}
        disabled={isHouseWithOneRoom}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M12 5V19M5 12H19" />
        </svg>
        Add room
      </button>

      {addRoomModal && (
        <Modal
          title="Add New Room"
          onClose={() => setAddRoomModal(false)}
          isOpen={() => setAddRoomModal(true)}
        >
          <AddRoomModal
            closeAddRoomModal={() => setAddRoomModal(false)}
            houseDetails={houseDetails}
            addRoom={addRoom}
          />
        </Modal>
      )}
    </div>
  );
}

export default EditRoomOption;
