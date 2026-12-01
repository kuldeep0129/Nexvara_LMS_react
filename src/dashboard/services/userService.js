
import api from "../../../src/services/api";

// ==========================================
// ERROR HANDLING
// ==========================================
const getErrorMessage = (error, fallbackMessage) => {
  const data = error.response?.data;

  if (data?.errors) {
    return Object.entries(data.errors)
      .map(([field, messages]) => {
        return `${field}: ${
          Array.isArray(messages) ? messages.join(", ") : messages
        }`;
      })
      .join(" | ");
  }

  return (
    data?.message ||
    data?.title ||
    error.message ||
    fallbackMessage
  );
};

// ==========================================
// USER SERVICE
// ==========================================
export const userService = {

  // 1. Get All Users List
  getUsersList: async (pageNumber = 1, pageSize = 10) => {
    try {
      const response = await api.get(
        "/Account/Get-List-Users",
        {
          params: {
            PageNumber: pageNumber,
            PageSize: pageSize,
          },
        }
      );

      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to fetch users list.")
      );
    }
  },

  // 2. Get User By ID
  getUserById: async (id) => {
    if (!id) {
      throw new Error("User ID is missing.");
    }

    try {
      const response = await api.get(
        "/Account/Get-ById-User",
        {
          params: { Id: id },
        }
      );

      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to fetch user details.")
      );
    }
  },

  // 3. Update User
  updateUser: async (id, formData) => {
    if (!id) {
      throw new Error("User ID is missing.");
    }

    try {
      const response = await api.post(
        "/Account/Update-User",
        {
          Id: id,
          ...formData,
        }
      );

      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to update user.")
      );
    }
  },

  // 4. Toggle User Status
  toggleUserStatus: async (id) => {
    if (!id) {
      throw new Error("User ID is missing.");
    }

    try {
      const response = await api.put(
        "/Account/Update-Status-User",
        null,
        {
          params: { Id: id },
        }
      );

      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to update status.")
      );
    }
  },
};
