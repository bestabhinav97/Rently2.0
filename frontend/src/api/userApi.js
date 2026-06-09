const BASE = "http://localhost:3000";

const userApi = {
  editUser: async (id, data) => {
    const response = await fetch(`${BASE}/users/editUser/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return response.json();
  },
};

export default userApi;
