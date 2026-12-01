
import api from "../../../../src/services/api";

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

  return unwrap(result);
};

// ==========================================
// STUDENT ASSESSMENT SERVICE
// ==========================================
export const studentAssessmentService = {

  // 1. Get My Assessments
  getMyAssessments: async () => {
    try {
      const response = await api.get(
        "/Student/Get-My-Assessments"
      );

      return validateResponse(
        response.data,
        "Unable to load assessments."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Unable to load assessments.")
      );
    }
  },

  // 2. Get Assessment Details
  getAssessmentDetails: async (assessmentId) => {
    if (!assessmentId) {
      throw new Error("Assessment ID is required.");
    }

    try {
      const response = await api.get(
        `/Student/Get-Assessment-Details/${assessmentId}`
      );

      return validateResponse(
        response.data,
        "Unable to load assessment questions."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(
          error,
          "Unable to load assessment questions."
        )
      );
    }
  },

  // 3. Start Assessment
  startAssessment: async (assessmentId) => {
    if (!assessmentId) {
      throw new Error("Assessment ID is required.");
    }

    try {
      const response = await api.post(
        `/Student/Start-Assessment/${assessmentId}`
      );

      return validateResponse(
        response.data,
        "Unable to start assessment."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Unable to start assessment.")
      );
    }
  },

  // 4. Submit Assessment
  submitAssessment: async (attemptId, payload) => {
    if (!attemptId) {
      throw new Error("Attempt ID is required.");
    }

    if (!payload) {
      throw new Error("Assessment submission payload is required.");
    }

    try {
      const response = await api.post(
        `/Student/Submit-Assessment/${attemptId}`,
        payload
      );

      return validateResponse(
        response.data,
        "Unable to submit assessment."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Unable to submit assessment.")
      );
    }
  },

  // 5. Get My Assessment Results
  getMyAssessmentResults: async () => {
    try {
      const response = await api.get(
        "/Student/Get-My-Assessment-Results"
      );

      return validateResponse(
        response.data,
        "Unable to load assessment results."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Unable to load assessment results.")
      );
    }
  },
};

// ==========================================
// EXPORT UNWRAP HELPER
// ==========================================
export const assessmentUnwrap = unwrap;
