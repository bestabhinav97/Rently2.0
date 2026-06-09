const getHouse = async () => {
  try {
    const res = await fetch("http://localhost:3000/house/getHouse", {
      method: "GET",
      credentials: "include",
    });

    const resData = await res.json();

    if (!res.ok) {
      throw new Error(resData.message || "Failed to fetch houses");
    }

    return resData;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const addNewHouse = async (newHouse) => {
  try {
    const res = await fetch("http://localhost:3000/house/addHouse", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newHouse),
    });

    const resData = await res.json();

    if (!res.ok) {
      throw new Error(resData.message || "Failed to add house");
    }

    return resData;
  } catch (error) {
    console.log("FRONTEND API ERROR:", error);
    throw error;
  }
};

const deleteHouse = async (_id) => {
  try {
    const res = await fetch(`http://localhost:3000/house/deleteHouse/${_id}`, {
      method: "DELETE",
      credentials: "include",
    });
    const resData = await res.json();
    if (res.success) {
      return resData;
    } else {
      return resData;
    }
  } catch (error) {
    console.log(error);
    return { success: false, data: error.message };
  }
};

const updateHouse = async (id, data) => {
  try {
    const res = await fetch(`http://localhost:3000/house/editHouseName/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const resData = await res.json();
    return resData;
  } catch (error) {
    console.log(error);
  }
};

const addRoom = async (houseId, newRoomDetails) => {
  try {
    const res = await fetch(`http://localhost:3000/house/addRoom/${houseId}`, {
      method: "POST",
      headers: { "Content-type": "application/json" },
      credentials: "include",
      body: JSON.stringify(newRoomDetails),
    });

    const resData = await res.json();

    if (!res.ok) {
      // res.ok is false for status >= 400
      throw new Error(resData.message || "Something went wrong");
    }

    return resData; // success object
  } catch (error) {
    console.log("API ERROR:", error.message);
    throw error; // let caller handle it
  }
};
const updateRoom = async (roomId, updateDetails) => {
  try {
    const res = await fetch(
      `http://localhost:3000/house/updateRoom/${roomId}`,
      {
        headers: {
          "Content-type": "application/json",
        },
        credentials: "include",
        method: "PATCH",
        body: JSON.stringify(updateDetails),
      },
    );
    const resData = await res.json();
    return resData;
  } catch (error) {
    console.log(error);
  }
};
const getRooms = async (houseId) => {
  try {
    const res = await fetch("http://localhost:3000/house/getRoom/", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-type": "application/json",
      },
      body: JSON.stringify({ houseId: houseId }),
    });
    const resData = await res.json();
    return resData;
  } catch (error) {
    console.log(error);
  }
};
// api/roomApi.js

const getAllRooms = async () => {
  try {
    const res = await fetch("http://localhost:3000/house/getAllRooms", {
      credentials: "include",
    });
    const resData = await res.json();

    return resData;
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Error fetching rooms",
    };
  }
};

const fetchRoomInfo = async (houseId, roomId) => {
  try {
    const res = await fetch("http://localhost:3000/house/getRoomInfo/", {
      headers: {
        "Content-Type": "application/json",
      },
      method: "POST",
      credentials: "include",
      body: JSON.stringify({
        houseId: houseId,
        roomId: roomId,
      }),
    });
    const resData = res.json();
    return resData;
  } catch (error) {
    console.log(error);
  }
};
export default {
  getHouse,
  addNewHouse,
  deleteHouse,
  updateHouse,
  addRoom,
  getRooms,
  fetchRoomInfo,
  updateRoom,
  getAllRooms,
};
