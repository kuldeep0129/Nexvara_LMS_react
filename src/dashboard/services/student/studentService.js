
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

      if (search) params.Search = search;
      if (status) params.Status = status;
      if (sortBy) params.SortBy = sortBy;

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
        getErrorMessage(error, "Failed to fetch enrolled batches.")
      );
    }
  },

  // 2. Continue Learning
  getContinueLearning: async () => {
    try {
      const response = await api.get(
        "/Student/Get-Continue-Learning"
      );

      return validateResponse(
        response.data,
        "Failed to fetch continue learning data."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(
          error,
          "Failed to fetch continue learning data."
        )
      );
    }
  },

  // 3. Get Upcoming Live Classes
  getUpcomingLiveClasses: async ({
    pageNumber = 1,
    pageSize = 10,
    signal,
  } = {}) => {
    try {
      const response = await api.get(
        "/LiveClass/Get-Student-Upcoming-LiveClasses",
        {
          params: {
            PageNumber: pageNumber,
            PageSize: pageSize,
          },
          signal,
        }
      );

      return validateResponse(
        response.data,
        "Failed to fetch upcoming live classes."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(
          error,
          "Failed to fetch upcoming live classes."
        )
      );
    }
  },

  // 4. Get My Class Attendance
  // StudentId backend JWT claim se read karega.
  getMyClassAttendance: async ({
    pageNumber = 1,
    pageSize = 100,
    signal,
  } = {}) => {
    try {
      const response = await api.get(
        "/Student/Get-Student-My-Class-Attendance",
        {
          params: {
            PageNumber: pageNumber,
            PageSize: pageSize,
          },
          signal,
        }
      );

      return validateResponse(
        response.data,
        "Failed to fetch your attendance history."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(
          error,
          "Failed to fetch your attendance history."
        )
      );
    }
  },

  // 5. Get My Certificates
  // StudentId backend JWT claim se read karega.
  getMyCertificates: async ({ signal } = {}) => {
    try {
      const response = await api.get(
        "/Student/Get-My-Certificates",
        { signal }
      );

      return validateResponse(
        response.data,
        "Failed to fetch your certificates."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(
          error,
          "Failed to fetch your certificates."
        )
      );
    }
  },

  // 6. Verify Certificate
  // Public endpoint - authentication disabled.
  verifyCertificate: async (verificationCode) => {
    if (!verificationCode) {
      throw new Error("Verification code is required.");
    }

    try {
      const response = await api.get(
        `/Certificate/Verify/${encodeURIComponent(verificationCode)}`,
        {
          headers: {
            Authorization: undefined,
          },
        }
      );

      return validateResponse(
        response.data,
        "Certificate verification failed."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(
          error,
          "Certificate verification failed."
        )
      );
    }
  },

  // 7. Get My Payments
  getMyPayments: async ({ signal } = {}) => {
    try {
      const response = await api.get(
        "/Student/Get-Studnet-My-Payment",
        { signal }
      );

      return validateResponse(
        response.data,
        "Failed to fetch your payment history."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(
          error,
          "Failed to fetch your payment history."
        )
      );
    }
  },
};
