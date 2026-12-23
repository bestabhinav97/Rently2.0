import { request, json } from "./client";
export default {
  login: details => request("/auth/login", json("POST", details)),
  demoAvailability: () => request("/auth/demo"),
  demoLogin: role => request("/auth/demo", json("POST", { role })),
  registerNew: details => request("/auth/register", json("POST", details)),
  logout: () => request("/auth/logout", json("POST")),
  authCheck: () => request("/auth/authCheck"),
  forgotPassword: email => request("/auth/forgot-password", json("POST", { email })),
  validateReset: token => request("/auth/reset-password/validate", json("POST", { token })),
  resetPassword: (token, password) => request("/auth/reset-password", json("POST", { token, password })),
};
