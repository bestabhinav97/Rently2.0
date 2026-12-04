import { request, json } from "./client";
export default {
  login: details => request("/auth/login", json("POST", details)),
  registerNew: details => request("/auth/register", json("POST", details)),
  logout: () => request("/auth/logout", json("POST")),
  authCheck: () => request("/auth/authCheck"),
  forgotPassword: email => request("/auth/forgot-password", json("POST", { email })),
  validateReset: token => request("/auth/reset-password/validate", json("POST", { token })),
  resetPassword: (token, password) => request("/auth/reset-password", json("POST", { token, password })),
};
