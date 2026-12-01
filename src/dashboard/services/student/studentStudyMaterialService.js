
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
// STUDENT STUDY MATERIAL SERVICE
// ==========================================
export const studentStudyMaterialService = {

  // Get Study Materials
  getStudyMaterials: async () => {
    try {
      const response = await api.get(
        "/Course/Get-List-Study-Material"
      );

      return validateResponse(
        response.data,
        "Failed to fetch study materials."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(
          error,
          "Failed to fetch study materials."
        )
      );
    }
  },
};
