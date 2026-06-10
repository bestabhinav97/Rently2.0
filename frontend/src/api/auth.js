const login = async (loginDetails) => {
  try {
    const { email, password } = loginDetails;
    const res = await fetch("http://localhost:3000/auth/login", {
      method: "POST",
      credentials: "include",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        email: email,
        password: password,
      }),
    });

    const responseData = await res.json();
    return responseData;
  } catch (error) {
    console.log("Auth error:", error.message);
    return { success: false, data: error.message };
  }
};

// REGISTER
const registerNew = async (userData) => {
  try {
    const { firstName, lastName, email, password, inviteCode } = userData;

    const res = await fetch("http://localhost:3000/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName,
        lastName,
        email,
        password,
        inviteCode,
      }),
    });

    // Handle server errors
    const resData = await res.json();
    return resData;
  } catch (error) {
    // Network or unexpected errors
    return { success: false, error: error.message || "Network error" };
  }
};

const logout = async () => {
  try {
    let res = await fetch("http://localhost:3000/auth/logout", {
      method: "POST",
      credentials: "include",
    });

    const data = res.json();
    if (res.success) {
      return data;
    } else {
      return data;
    }
  } catch (error) {
    console.log("AUTH FRONTEND ERROR", error);
  }
};

// AUTH CHECK
const authCheck = async () => {
  try {
    const res = await fetch("http://localhost:3000/auth/authCheck", {
      method: "GET",
      credentials: "include",
    });
    const data = await res.json();

    if (res.success) {
      return data;
    } else {
      return data;
    }
  } catch (error) {
    console.log("REACT API ERROR LOG:", error);
  }
};
export default { login, registerNew, logout, authCheck };
