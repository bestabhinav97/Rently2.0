import "./AddRoomModal.css";
import { useState } from "react";
import { toast } from "react-toastify";
import houseApi from "../../api/houseApi";

function AddRoomModal(props) {
  const { closeAddRoomModal, houseDetails, addRoom } = props;

  const [roomNumber, setRoomNumber] = useState("");
  const [roomRent, setRoomRent] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (busy) return;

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

    setBusy(true);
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
    } finally { setBusy(false); }
  }

  return (
    <form className="add-room-modal-form-body" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="roomNumber">Room Number*</label>
        <input
          type="text" id="roomNumber"
          placeholder="Enter room number"
          value={roomNumber}
          onChange={(e) => setRoomNumber(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="roomRent">Base Rent (INR)*</label>
        <input
          type="number" id="roomRent" step="0.01"
          placeholder="Enter base rent"
          value={roomRent}
          onChange={(e) => setRoomRent(e.target.value)}
          min="0"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="roomNotes">Notes (optional)</label>
        <textarea id="roomNotes"
          rows="4"
          placeholder="Any additional notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <button type="submit" className="submit-room-btn" disabled={busy}>
        Add Room
      </button>
    </form>
  );
}

export default AddRoomModal;
