const API_BASE_URL = "http://localhost:3000";

const rentApi = {
  // Get all tenants by house ID
  getTenantsByHouseId: async (houseId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/tenant/house/${houseId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching tenants:", error);
      throw error;
    }
  },

  // Generate 12 months of rent records
  generateRentRecords: async (tenantId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/rent/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ tenantId }),
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error generating rent records:", error);
      throw error;
    }
  },

  // Get all rent records for a tenant
  getTenantRentRecords: async (tenantId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/rent/tenant/${tenantId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching rent records:", error);
      throw error;
    }
  },

  // Update rent payment status
  updateRentPaymentStatus: async (
    rentPaymentId,
    status,
    amountPaid,
    paidDate,
    notes,
  ) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/rent/update/${rentPaymentId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ status, amountPaid, paidDate, notes }),
        },
      );
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error updating rent payment:", error);
      throw error;
    }
  },

  // Send reminder via email or phone
  sendReminder: async (rentPaymentId, method) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/rent/send-reminder/${rentPaymentId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ method }),
        },
      );
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error sending reminder:", error);
      throw error;
    }
  },

  // Get rent statistics
  getRentStatistics: async (filters = {}) => {
    try {
      let url = `${API_BASE_URL}/rent/statistics`;
      if (filters.houseId)
        url = `${API_BASE_URL}/rent/statistics/house/${filters.houseId}`;
      if (filters.tenantId)
        url = `${API_BASE_URL}/rent/statistics/tenant/${filters.tenantId}`;

      const response = await fetch(url, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching rent statistics:", error);
      throw error;
    }
  },
  // Get all global rent records
  getAllRentRecords: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/rent/all`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching rent records:", error);
      throw error;
    }
  },
};

export default rentApi;
