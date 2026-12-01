
import api from "./api";

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || "https://localhost:7081/api"
).replace(/\/+$/, "");

const getErrorMessage = (data, fallback) =>
  data?.message || data?.title || fallback;

export const authService = {
  // REGISTER
  register: async (userData) => {
    const payload = {
      fullName: userData.fullName,
      email: userData.email,
      mobileNo: userData.phone,
      password: userData.password,
      role: 2,
    };

    const response = await fetch(`${API_BASE}/Account/Register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        getErrorMessage(data, "Registration failed.")
      );
    }

    return data;
  },

  // LOGIN
  login: async (credentials) => {
    const response = await fetch(`${API_BASE}/Account/Login-User`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: credentials.email,
        password: credentials.password,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        getErrorMessage(
          data,
          "Invalid credentials. Please try again."
        )
      );
    }

    if (data.success && data.data) {
      const user = data.data;

      if (!user.accessToken || !user.refreshToken) {
        throw new Error("Login response does not contain valid tokens.");
      }

      // Save both tokens
      localStorage.setItem("token", user.accessToken);
      localStorage.setItem("refreshToken", user.refreshToken);

      // Save complete user information
      localStorage.setItem("user", JSON.stringify(user));
    }

    return data;
  },

  // FORGOT PASSWORD
  forgotPassword: async (email) => {
    const response = await fetch(
      `${API_BASE}/Account/Forgot-Password`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email }),
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        getErrorMessage(data, "Failed to send reset email.")
      );
    }

    return data;
  },

  // RESET PASSWORD
  resetPassword: async (payload) => {
    const response = await fetch(
      `${API_BASE}/Account/Reset-Password`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        getErrorMessage(
          data,
          "Failed to reset password. The link may be expired."
        )
      );
    }

    return data;
  },

  // CHANGE PASSWORD
  // Uses Axios interceptor for automatic token refresh
  changePassword: async (payload) => {
    try {
      const response = await api.post(
        "/Account/Change-Password",
        payload
      );

      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(
          error.response?.data,
          error.message ||
            "Failed to change password. Please check your current password."
        )
      );
    }
  },

  // LOGOUT
  logout: async () => {
    try {
      const refreshToken = localStorage.getItem("refreshToken");

      if (refreshToken) {
        await api.post("/Account/Logout", { refreshToken });
      }
    } catch (error) {
      console.error("Logout API error:", error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");
    }
  },
};
