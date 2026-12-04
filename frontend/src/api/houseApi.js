import { request, json } from "./client";
export default {
  getHouse: () => request("/house/getHouse"),
  addNewHouse: details => request("/house/addHouse", json("POST", details)),
  deleteHouse: id => request(`/house/deleteHouse/${id}`, json("DELETE")),
  updateHouse: (id, details) => request(`/house/editHouseName/${id}`, json("PATCH", details)),
  addRoom: (houseId, details) => request(`/house/addRoom/${houseId}`, json("POST", details)),
  getRooms: houseId => request("/house/getRoom", json("POST", { houseId })),
  fetchRoomInfo: (houseId, roomId) => request("/house/getRoomInfo", json("POST", { houseId, roomId })),
  updateRoom: (id, details) => request(`/house/updateRoom/${id}`, json("PATCH", details)),
  deleteRoom: id => request(`/house/deleteRoom/${id}`, json("DELETE")),
  getAllRooms: () => request("/house/getAllRooms"),
};
