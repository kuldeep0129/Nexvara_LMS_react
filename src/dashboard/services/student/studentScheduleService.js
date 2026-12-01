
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
// RESPONSE UNWRAP
// ==========================================
const unwrap = (result) =>
  result?.data ??
  result?.Data ??
  result?.result ??
  result?.Result ??
  result;

// ==========================================
// GET STUDENT SCHEDULE
// ==========================================
export const getStudentSchedule = async (dateTime, signal) => {
  if (!dateTime) {
    throw new Error("Date time is required.");
  }

  try {
    const response = await api.get(
      "/Student/Get-List-Student-Schedule",
      {
        params: { dateTime },
        signal,
      }
    );

    const result = response.data;

    if (
      result?.success === false ||
      result?.Success === false
    ) {
      throw new Error(
        result?.message ||
        result?.Message ||
        "Failed to load schedule."
      );
    }

    // Supports both wrapped and direct list responses.
    const sessions = unwrap(result);

    if (!Array.isArray(sessions)) {
      throw new Error(
        "Invalid schedule response from server."
      );
    }

    return sessions;
  } catch (error) {
    throw new Error(
      getErrorMessage(error, "Unable to load schedule.")
    );
  }
};
