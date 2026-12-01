
import api from "../../../../src/services/api";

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
    data?.Message ||
    data?.title ||
    error.message ||
    fallbackMessage
  );
};

// ==========================================
// RESPONSE VALIDATION
// ==========================================
const validateResponse = (result, fallbackMessage) => {
  if (
    result?.success === false ||
    result?.Success === false
  ) {
    throw new Error(
      result?.message ||
      result?.Message ||
      fallbackMessage
    );
  }

  return result;
};

// ==========================================
// STUDENT SERVICE
// ==========================================
export const studentService = {

  // 1. Get Enrolled Batches
  getEnrolledBatches: async ({
    pageNumber = 1,
    pageSize = 10,
    search = "",
    status = "",
    sortBy = "Progress",
  } = {}) => {
    try {
      const params = {
        PageNumber: pageNumber,
        PageSize: pageSize,
      };

      if (search) {
        params.Search = search;
      }

      if (status) {
        params.Status = status;
      }

      if (sortBy) {
        params.SortBy = sortBy;
      }

      const response = await api.get(
        "/Student/Get-List-Enrolled-Batches",
        { params }
      );

      return validateResponse(
        response.data,
        "Failed to fetch enrolled batches."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(
          error,
          "Failed to fetch enrolled batches."
        )
      );
    }
  },
};
