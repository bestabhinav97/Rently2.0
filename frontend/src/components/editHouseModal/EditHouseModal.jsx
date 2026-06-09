import EditHouseDetails from "./EditHouseDetails";
import EditRoom from "../editRoom/EditRoom";
import HouseImages from "./HouseImages";
import "./EditHouseModal.css";

function EditHouseModal({
  houseDetails,
  editHouseField,
  addRoom,
  rooms,
  images,
  setImages,
}) {
  return (
    <div className="edit-house-modal">
      <HouseImages
        houseId={houseDetails._id}
        houseDetails={houseDetails}
        images={images}
        setImages={setImages}
      />
      <EditHouseDetails
        houseDetails={houseDetails}
        editHouseField={editHouseField}
      />
      <EditRoom houseDetails={houseDetails} addRoom={addRoom} rooms={rooms} />
    </div>
  );
}

export default EditHouseModal;
