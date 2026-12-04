import { API_BASE, request, json } from "./client";
const endpoint = roomId => `/house/rooms/${roomId}/documents`;
export default {
  list: roomId => request(endpoint(roomId)),
  upload: (roomId, files) => {
    const body = new FormData();
    files.forEach(file => body.append("documents", file));
    return request(endpoint(roomId), { method: "POST", body });
  },
  remove: (roomId, id) => request(`${endpoint(roomId)}/${id}`, json("DELETE")),
  file: async (roomId, id) => {
    const response = await fetch(`${API_BASE}${endpoint(roomId)}/${id}`, { credentials: "include" });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.message || "Unable to open this document. Please try again.");
    }
    return response.blob();
  },
};
