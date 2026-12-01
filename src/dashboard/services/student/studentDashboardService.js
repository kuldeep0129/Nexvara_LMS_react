
import api from "../../../../src/services/api";

// ==========================================
// ERROR HANDLING
// ==========================================
const getErrorMessage = (error, fallbackMessage) => {
  const status = error.response?.status;
  const data = error.response?.data;

  if (status === 401) {
    return "Session expired. Please login again.";
  }

  if (status === 403) {
    return "You are not authorized to access this dashboard.";
  }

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
    data?.Message ||
    data?.title ||
    error.message ||
    fallbackMessage
  );
};

// ==========================================
// RESPONSE VALIDATION
// ==========================================
const validateResponse = (result) => {
  if (
    result?.success === false ||
    result?.Success === false
  ) {
    throw new Error(
      result?.message ||
      result?.Message ||
      "Failed to fetch student dashboard."
    );
  }

  return result;
};

// ==========================================
// GET STUDENT DASHBOARD
// ==========================================
const getStudentDashboard = async (signal) => {
  try {
    const response = await api.get(
      "/Student/Get-Student-Dashboard",
      { signal }
    );

    return validateResponse(response.data);
  } catch (error) {
    throw new Error(
      getErrorMessage(
        error,
        "Unable to load dashboard."
      )
    );
  }
};

// ==========================================
// STUDENT DASHBOARD SERVICE
// ==========================================
export const studentDashboardService = {
  getStudentDashboard,
};
