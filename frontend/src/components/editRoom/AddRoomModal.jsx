import "./AddRoomModal.css";
import { useState } from "react";
import { toast } from "react-toastify";
import houseApi from "../../api/houseApi";
import Modal from "../global/Modal";
import { formatCurrency } from "../../utils/currency";

function AddRoomModal(props) {
  const { closeAddRoomModal, houseDetails, addRoom } = props;

  const [roomNumber, setRoomNumber] = useState("");
  const [roomRent, setRoomRent] = useState("");
  const [notes, setNotes] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    // Basic validation
    if (!roomNumber.trim() || !roomRent) {
      toast.error("Please fill in all required fields.");
      return;
    }

    if (Number(roomRent) < 0) {
      toast.error("Base rent cannot be negative.");
      return;
    }

    const newRoomDetails = {
      roomNumber: roomNumber.trim(),
      roomRent: Number(roomRent),
      roomNotes: notes.trim(),
    };

    try {
      const res = await houseApi.addRoom(houseDetails._id, newRoomDetails);

      if (res.success) {
        toast.success("Room Added Successfully");
        addRoom(res.data);
        closeAddRoomModal();
      } else {
        toast.error(res.message);
      }
    } catch (error) {
      toast.error(error.message || "Error adding room");
    }
  }

  return (
    <form className="add-room-modal-form-body" onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Room Number*</label>
        <input
          type="text"
          placeholder="Enter room number"
          value={roomNumber}
          onChange={(e) => setRoomNumber(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label>Base Rent*</label>
        <input
          type="number"
          placeholder="Enter base rent"
          value={roomRent}
          onChange={(e) => setRoomRent(e.target.value)}
          min="0"
          required
        />
      </div>

      <div className="form-group">
        <label>Notes (optional)</label>
        <textarea
          rows="4"
          placeholder="Any additional notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <button type="submit" className="submit-room-btn">
        Add Room
      </button>
    </form>
  );
}

export default AddRoomModal;
