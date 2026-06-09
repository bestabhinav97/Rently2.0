import { useNavigate } from "react-router-dom";
import houseApi from "../../api/houseApi";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import RoomDetails from "../../components/RoomManager/RoomDetails";
import TenantDetails from "../../components/RoomManager/TenantDetails";
import tenantApi from "../../api/tenantApi";
import LivingWith from "../../components/RoomManager/LivingWith";
import "./RoomManager.css";

function RoomManager() {
  const navigate = useNavigate();
  const { houseId, roomId } = useParams();
  const [roomInfo, setRoomInfo] = useState({});
  const [tenant, setTenant] = useState({});

  useEffect(() => {
    async function fetchRoomInfo(houseId, roomId) {
      try {
        const res = await houseApi.fetchRoomInfo(houseId, roomId);
        setRoomInfo(res.data);
      } catch (error) {
        console.log(error);
      }
    }
    fetchRoomInfo(houseId, roomId);
  }, []);

  useEffect(() => {
    async function fetchTenant() {
      try {
        if (roomInfo.tenantId) {
          const res = await tenantApi.fetchTenantById(roomInfo.tenantId);
          setTenant(res.data);
          console.log("TENANNT INFO", tenant);
        }
      } catch (error) {
        console.log(error);
      }
    }

    fetchTenant();
  }, [roomInfo]);

  function handleTrackRent() {
    navigate(`/properties/${houseId}/rent`);
  }

  async function handleDeleteRoom(roomId) {
    // Added confirmation window step here
    const confirmDelete = window.confirm(
      "ARE YOU SURE YOU WANT TO DELETE? IT WILL REMOVE ALL DATA RELATED TO THE PROPERTY",
    );

    if (!confirmDelete) return; // Exit if the user cancels

    try {
      const res = await houseApi.deleteRoom(roomId);
      console.log(res);
      navigate(-1);
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <div className="room-manager-page">
      <RoomDetails roomInfo={roomInfo} tenant={tenant} />

      <TenantDetails
        houseId={houseId}
        roomInfo={roomInfo}
        tenant={tenant}
        setTenant={setTenant}
      />

      <LivingWith tenant={tenant} />
      <div className="room-manager-actions">
        <button
          className="room-action-btn track-rent-btn"
          onClick={handleTrackRent}
        >
          TRACK RENT
        </button>
        <button
          className="room-action-btn delete-room-btn"
          onClick={() => handleDeleteRoom(roomId)}
        >
          DELETE ROOM
        </button>
      </div>
    </div>
  );
}

export default RoomManager;
