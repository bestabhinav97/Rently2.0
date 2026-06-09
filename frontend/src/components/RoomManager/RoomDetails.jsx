import { useEffect, useState } from "react";
import edit from "../../assets/edit.svg";
import "./roomDetails.css";
import houseApi from "../../api/houseApi";
import { toast } from "react-toastify";
import { formatCurrency } from "../../utils/currency";

function RoomDetailsCard({ roomInfo, tenant }) {
  const [values, setValues] = useState({});
  const [editingField, setEditingField] = useState("");

  useEffect(() => {
    setValues({
      roomNumber: roomInfo.roomNumber,
      roomRent: roomInfo.roomRent,
      roomNotes: roomInfo.roomNotes,
    });
  }, [roomInfo]);

  function handleChange(field, value) {
    setValues((prevValues) => ({
      ...prevValues,
      [field]: value,
    }));
  }

  async function handleSave(field) {
    const valueToSend = values[field];
    const updateObject = {
      [field]: field === "roomRent" ? Number(valueToSend) : valueToSend,
    };

    try {
      const response = await houseApi.updateRoom(roomInfo._id, updateObject);

      if (response.success) {
        toast.success("ROOM UPDATED");
        setEditingField("");
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to update room";

      toast.error(message);
    }
  }

  function renderRow(label, field) {
    const isEditing = editingField === field;

    return (
      <div className="row">
        {isEditing ? (
          <>
            <input
              type={field === "roomNotes" ? "text" : "number"}
              className="inlineInput"
              value={values[field] ?? ""}
              onChange={(e) => handleChange(field, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSave(field);
              }}
            />

            <button className="editBtn" onClick={() => handleSave(field)}>
              Save
            </button>
          </>
        ) : (
          <>
            <p>
              {label}:{" "}
              <span className="value">
                {field === "roomRent"
                  ? formatCurrency(values[field])
                  : values[field]}
              </span>
            </p>

            <button className="editBtn" onClick={() => setEditingField(field)}>
              <img src={edit} alt="edit" />
            </button>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="editRoomModal-RoomDetails">
      <h4>Room Details</h4>

      {renderRow("ROOM NUMBER", "roomNumber")}
      {renderRow("ROOM RENT", "roomRent")}
      {renderRow("ROOM NOTES", "roomNotes")}

      <div className="row">
        <p>
          ROOM STATUS:{" "}
          <span className="value">{tenant?._id ? "Occupied" : "Vacant"}</span>
        </p>
      </div>
    </div>
  );
}

export default RoomDetailsCard;
