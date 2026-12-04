import { request, json } from "./client";
export default {
  getTenantsByHouseId: id => request(`/tenant/house/${id}`),
  generateRentRecords: tenantId => request("/rent/generate", json("POST", { tenantId })),
  getTenantRentRecords: id => request(`/rent/tenant/${id}`),
  updateRentPaymentStatus: (id, status, amountPaid, paidDate, notes) => request(`/rent/update/${id}`, json("PUT", { status, amountPaid, paidDate, notes })),
  sendReminder: (id, method) => request(`/rent/send-reminder/${id}`, json("POST", { method })),
  getRentStatistics: (filters = {}) => request(filters.tenantId ? `/rent/statistics/tenant/${filters.tenantId}` : filters.houseId ? `/rent/statistics/house/${filters.houseId}` : "/rent/statistics"),
  getAllRentRecords: () => request("/rent/all"),
};
