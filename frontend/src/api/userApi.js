import { request, json } from "./client";
export default {
  editUser: (id, data) => request(`/users/editUser/${id}`, json("PATCH", data)),
  getMe: (refreshStripe = false) => request(`/users/getMe${refreshStripe ? "?refreshStripe=true" : ""}`),
  createStripeConnectLink: () => request("/users/create-stripe-connect-link", json("POST")),
  getStripeLoginLink: () => request("/users/getStripeLoginLink"),
  disconnectStripe: () => request("/users/disconnect-stripe", json("POST")),
};
