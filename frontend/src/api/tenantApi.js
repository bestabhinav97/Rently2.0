import { request, json } from "./client";
export default {
  createTenant: details => request("/tenant/addTenant", json("POST", details)),
  deleteTenant: id => request(`/tenant/deleteTenant/${id}`, json("DELETE")),
  fetchTenantById: id => request(`/tenant/getTenant/${id}`),
  addLivingWithMember: (id, member) => request(`/tenant/addLivingWith/${id}`, json("POST", { member })),
  removeLivingWithMember: (id, member) => request(`/tenant/removeLivingWith/${id}/${encodeURIComponent(member)}`, json("DELETE")),
  fetchAllTenants: () => request("/tenant/getAllTenants"),
};
