import "./houseCard.css";
import houseApi from "../../api/houseApi";
import { toast } from "react-toastify";
import houseSvg from "../../assets/house.svg";
import appartmentSvg from "../../assets/appartment.svg";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Modal from "../global/Modal";
import EditHouseModal from "../editHouseModal/EditHouseModal";

function HouseCard({ houseId, houseDetails, deleteHouse, editHouseField }) {
  const navigate = useNavigate();
  const { houseId: routeHouseId } = useParams();
  const editModalState = routeHouseId === houseDetails._id;
  const [rooms, setRooms] = useState([]);
  const [roomCount, setRoomCount] = useState(0);
  const [images, setImages] = useState(houseDetails.images || []);

  useEffect(() => {
    async function getRooms(id) {
      try {
        const res = await houseApi.getRooms(id);
        setRooms(Array.isArray(res.data) ? res.data : []);
      } catch (error) {
        console.error(error);
        setRooms([]);
      }
    }
    if (houseId) {
      getRooms(houseId);
    }
  }, [houseId, houseDetails.houseId]);

  useEffect(() => {
    setRoomCount(rooms.length);
  }, [rooms]);

  function addRoom(newRoom) {
    setRooms((prevRooms) => [...prevRooms, newRoom]);
  }

  async function onDelete(id, e) {
    e.stopPropagation();

    // Added confirmation window step here
    const confirmDelete = window.confirm(
      "ARE YOU SURE YOU WANT TO DELETE? IT WILL REMOVE ALL DATA RELATED TO THE PROPERTY",
    );

    if (!confirmDelete) return; // Exit if the user cancels

    try {
      const res = await houseApi.deleteHouse(id);
      if (res.success) {
        toast.success(res.data);
        deleteHouse(houseDetails._id);
      }
    } catch (error) {
      console.error(error);
    }
  }

  const isApartment = houseDetails.type?.toLowerCase() === "apartment";
  const accentClass = isApartment ? "apartment-accent" : "house-accent";

  return (
    <div className="house-card-outer">
      <div className="house-card">
        {console.log(houseDetails)}
        {/* TOP SECTION: Holds the type badge and central icon */}
        <div
          className={`house-card-header ${accentClass} ${houseDetails.images && houseDetails.images.length > 1 ? "has-image" : ""}`}
        >
          <span className="houseType">
            {isApartment ? "Apartment" : "House"}
          </span>
          {/* <img
            className="houseSvg"
            src={isApartment ? appartmentSvg : houseSvg}
            alt={`${houseDetails.type} Visual Asset`}
          /> */}
          {houseDetails.images && houseDetails.images.length >= 1 ? (
            <img
              className="house-card-image"
              src={`http://localhost:3000${houseDetails.images[0]}`}
              alt={`${houseDetails.type} Visual Asset`}
            />
          ) : (
            /* Optional fallback if image doesn't exist */
            <img
              className="houseSvg"
              src={isApartment ? appartmentSvg : houseSvg}
              alt="Fallback"
            />
          )}
        </div>

        {/* MIDDLE SECTION: Card body text fields */}
        <div className="house-card-body">
          <h3 className="houseName">{houseDetails.name}</h3>
          <p className="houseAddress">{houseDetails.address}</p>

          <div className="roomCount">
            <span>🚪 {roomCount} rooms</span>
            <span>👤 {houseDetails.tenantCount || "0"} tenants</span>
          </div>
        </div>

        {/* ACTION TOOLBAR BAR CONTROLS */}
        <div className="house-options">
          <button onClick={() => navigate(`/properties/${houseDetails._id}`)}>
            EDIT
          </button>
          <button
            onClick={() => navigate(`/properties/${houseDetails._id}/rent`)}
          >
            RENT MANAGER
          </button>
          <button onClick={(e) => onDelete(houseDetails._id, e)}>DELETE</button>
        </div>
      </div>

      {/* MODAL WORKFLOW OVERLAYS */}
      {editModalState && (
        <Modal
          isOpen={editModalState}
          onClose={() => navigate("/properties")}
          title="EDIT HOUSE"
        >
          <EditHouseModal
            houseDetails={houseDetails}
            editHouseField={editHouseField}
            rooms={rooms}
            addRoom={addRoom}
            images={images}
            setImages={setImages}
          />
        </Modal>
      )}
    </div>
  );
}

export default HouseCard;
