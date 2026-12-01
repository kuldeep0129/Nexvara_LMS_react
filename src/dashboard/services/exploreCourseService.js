import api from "../../../src/services/api";
// Read camelCase and PascalCase API properties
const getValue = (data, ...keys) => {
  if (!data || typeof data !== "object") {
    return undefined;
  }

  for (const key of keys) {
    if (data[key] !== undefined && data[key] !== null) {
      return data[key];
    }
  }

  return undefined;
};

// Validate API-level responses
const validateResponse = (data, fallbackMessage) => {
  const success = getValue(data, "success", "Success");
  const message = getValue(data, "message", "Message");

  if (success === false) {
    throw new Error(
      message ||
      getValue(data, "title", "Title") ||
      fallbackMessage
    );
  }

  return data;
};

// Handle Axios errors
const handleApiError = (error, fallbackMessage) => {
  const data = error.response?.data;

  const message =
    getValue(data, "message", "Message") ||
    getValue(data, "title", "Title") ||
    error.message ||
    fallbackMessage;

  throw new Error(message);
};

export const exploreCourseService = {
  /**
   * Get batches/courses for Explore Courses page.
   */
  getExploreCourses: async (filters = {}) => {
    const {
      search = "",
      priceType = "",
      enrollmentStatus = "",
      level = "",
      mode = "",
      sortBy = "Popular",
      pageNumber = 1,
      pageSize = 6,
    } = filters;

    const params = {};

    if (search.trim()) params.Search = search.trim();
    if (priceType) params.PriceType = priceType;
    if (enrollmentStatus) params.EnrollmentStatus = enrollmentStatus;

    if (level !== "" && level !== null && level !== undefined) {
      params.Level = String(level);
    }

    if (mode) params.Mode = mode;
    if (sortBy) params.SortBy = sortBy;

    params.PageNumber = Math.max(1, Number(pageNumber) || 1);
    params.PageSize = Math.max(1, Number(pageSize) || 6);

    try {
      const response = await api.get(
        "/Student/Get-List-Explore-Course",
        { params }
      );

      return validateResponse(
        response.data,
        "Failed to fetch courses."
      );
    } catch (error) {
      handleApiError(error, "Failed to fetch courses.");
    }
  },

  /**
   * Enroll logged-in student in a batch.
   *
   * Free course: enrollment data only.
   * Paid course: enrollment + Razorpay order details.
   */
  enrollInBatch: async (batchId, courseId) => {
    const parsedBatchId = Number(batchId);
    const parsedCourseId = Number(courseId);

    if (!Number.isInteger(parsedBatchId) || parsedBatchId <= 0) {
      throw new Error("Invalid batch ID.");
    }

    if (!Number.isInteger(parsedCourseId) || parsedCourseId <= 0) {
      throw new Error("Invalid course ID.");
    }

    const token =
      localStorage.getItem("accessToken") ||
      localStorage.getItem("token");

    if (!token) {
      throw new Error("Please log in before enrolling in a batch.");
    }

    try {
      const response = await api.post(
        "/Student/Create-StudentEnrollment",
        {
          batchId: parsedBatchId,
          courseId: parsedCourseId,
        }
      );

      return validateResponse(
        response.data,
        "Failed to enroll in batch."
      );
    } catch (error) {
      handleApiError(error, "Failed to enroll in batch.");
    }
  },

  /**
   * Verify Razorpay payment signature.
   *
   * Existing endpoint: POST /Student/Verify
   */
  verifyPayment: async (payload) => {
    try {
      const response = await api.post(
        "/Student/Verify",
        payload
      );

      return validateResponse(
        response.data,
        "Payment verification failed."
      );
    } catch (error) {
      handleApiError(error, "Payment verification failed.");
    }
  },
};

export default exploreCourseService;
