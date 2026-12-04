export const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
export async function request(path, options = {}) {
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      credentials: "include", ...options,
      headers: options.body && !(options.body instanceof FormData)
        ? { "Content-Type": "application/json", ...options.headers } : options.headers,
    });
    const data = await response.json();
    if (!response.ok || data.success === false) {
      return { ...data, success: false, message: data.message || "Request failed", data: data.message || "Request failed" };
    }
    return data;
  } catch {
    return { success: false, message: "Unable to connect to the server. Please try again.", data: "Unable to connect to the server. Please try again." };
  }
}
export const json = (method, body) => ({ method, ...(body !== undefined && { body: JSON.stringify(body) }) });
