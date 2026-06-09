const createTenant = async (newTenant) => {
  try {
    console.log(newTenant);
    const res = await fetch("http://localhost:3000/tenant/addTenant", {
      credentials: "include",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newTenant),
    });
    const resData = await res.json();
    return resData;
  } catch (error) {
    console.log(error);
  }
};

const deleteTenant = async (tenantId) => {
  try {
    const res = await fetch(
      `http://localhost:3000/tenant/deleteTenant/${tenantId}`,
      {
        method: "DELETE",
        credentials: "include",
      },
    );

    const resData = await res.json();
    return resData;
  } catch (error) {
    console.log(error);
  }
};

const fetchTenantById = async (tenantId) => {
  try {
    const res = await fetch(
      `http://localhost:3000/tenant/getTenant/${tenantId}`,
      {
        method: "GET",
        credentials: "include",
      },
    );

    const resData = await res.json();

    // ❗ Handle HTTP errors (NOT caught by catch)
    if (!res.ok) {
      throw new Error(resData?.data || "Failed to fetch tenant");
    }

    return resData;
  } catch (error) {
    console.error("Fetch tenant error:", error.message);

    // Optional: return structured error
    return {
      success: false,
      data: error.message,
    };
  }
};

const addLivingWithMember = async (tenantId, member) => {
  try {
    const res = await fetch(
      `http://localhost:3000/tenant/addLivingWith/${tenantId}`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ member }),
      },
    );

    const resData = await res.json();

    if (!res.ok) {
      throw new Error(resData?.data || "Failed to add member");
    }

    return resData;
  } catch (error) {
    console.error("Add living with error:", error.message);
    return {
      success: false,
      data: error.message,
    };
  }
};

const removeLivingWithMember = async (tenantId, member) => {
  try {
    const res = await fetch(
      `http://localhost:3000/tenant/removeLivingWith/${tenantId}/${encodeURIComponent(member)}`,
      {
        method: "DELETE",
        credentials: "include",
      },
    );

    const resData = await res.json();

    if (!res.ok) {
      throw new Error(resData?.data || "Failed to remove member");
    }

    return resData;
  } catch (error) {
    console.error("Remove living with error:", error.message);
    return {
      success: false,
      data: error.message,
    };
  }
};

const fetchAllTenants = async () => {
  try {
    const res = await fetch("http://localhost:3000/tenant/getAllTenants", {
      method: "GET",
      credentials: "include",
    });

    const resData = await res.json();

    if (!res.ok) {
      throw new Error(resData?.data || "Failed to fetch tenants");
    }

    return resData;
  } catch (error) {
    console.error("Fetch all tenants error:", error.message);
    return {
      success: false,
      data: error.message,
    };
  }
};

export default {
  createTenant,
  deleteTenant,
  fetchTenantById,
  addLivingWithMember,
  removeLivingWithMember,
  fetchAllTenants,
};
