import { formatCurrency } from "../../utils/currency";
import EditHouseDetails from "./EditHouseDetails";
import EditRoom from "../editRoom/EditRoom";
import HouseImages from "./HouseImages";
import "./EditHouseModal.css";
import { Building2, House, MapPin, Image } from "lucide-react";

function EditHouseModal({
  houseDetails,
  editHouseField,
  addRoom,
  rooms,
  images,
  setImages,
}) {
  const occupied = rooms.filter(room => room.roomStatus === "occupied").length;
  const PropertyIcon = houseDetails.type === "apartment" ? Building2 : House;
  return (
    <div className="edit-house-modal">
      <div className="property-modal-overview">
        <span className="property-modal-icon"><PropertyIcon size={27} /></span>
        <div className="property-modal-title"><span>{houseDetails.type === "apartment" ? "Apartment" : "House"}</span><h2>{houseDetails.name}</h2><p><MapPin size={14} /><span>{houseDetails.address}</span></p></div>
        <dl className="property-modal-stats"><div><dt>Rooms</dt><dd>{rooms.length}</dd></div><div><dt>Occupied</dt><dd>{occupied}</dd></div><div><dt>Vacant</dt><dd>{rooms.length - occupied}</dd></div><div><dt>Monthly rent</dt><dd>{formatCurrency(rooms.filter(room => room.roomStatus === "occupied").reduce((sum, room) => sum + room.roomRent, 0))}</dd></div></dl>
      </div>
      <div className="property-modal-grid"><section className="property-photos-panel"><div className="surface-heading"><span><Image size={18} /></span><div><h2>Property photos</h2></div></div>
      <HouseImages
        houseId={houseDetails._id}
        houseDetails={houseDetails}
        images={images}
        setImages={setImages}
      />
      </section>
      <EditHouseDetails
        houseDetails={houseDetails}
        editHouseField={editHouseField}
      />
      </div>
      <EditRoom houseDetails={houseDetails} addRoom={addRoom} rooms={rooms} />
    </div>
  );
}

export default EditHouseModal;
