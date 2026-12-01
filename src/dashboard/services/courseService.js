
import api from "../../../src/services/api";

// ==========================================
// ERROR HANDLING
// ==========================================
const getErrorMessage = (error, fallbackMessage) => {
  const data = error.response?.data;

  if (data?.errors) {
    return Object.entries(data.errors)
      .map(([field, messages]) => {
        const message = Array.isArray(messages)
          ? messages.join(", ")
          : messages;

        return `${field}: ${message}`;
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
// COURSE SERVICE
// ==========================================
export const courseService = {

  // 1. CREATE COURSE
  createCourse: async (formData) => {
    try {
      if (!(formData instanceof FormData)) {
        throw new Error("Course data must be FormData.");
      }

      if (!formData.get("Title")?.trim()) {
        throw new Error("Course title is required.");
      }

      if (!formData.get("Slug")?.trim()) {
        throw new Error("Course slug is required.");
      }

      const response = await api.post(
        "/Course/Create-Course",
        formData
      );

      return response.data;

    } catch (error) {
      console.error(
        "Create Course API Error:",
        error.response?.data || error
      );

      throw new Error(
        getErrorMessage(error, "Failed to create course.")
      );
    }
  },

  // 2. GET COURSES LIST
  getCoursesList: async (pageNumber = 1, pageSize = 10) => {
    try {
      const response = await api.get(
        "/Course/Get-List-Course",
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
        getErrorMessage(error, "Failed to fetch courses list.")
      );
    }
  },

  // 3. GET COURSE BY ID
  getCourseById: async (id) => {
    if (!id) throw new Error("Course ID is missing.");

    try {
      const response = await api.get(
        "/Course/Get-Course",
        {
          params: { Id: id },
        }
      );

      return response.data;

    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to fetch course details.")
      );
    }
  },

  // 4. TOGGLE COURSE STATUS
  toggleCourseStatus: async (id) => {
    if (!id) throw new Error("Course ID is missing.");

    try {
      const response = await api.put(
        "/Course/update-status-Course",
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

  // 5. UPDATE COURSE
  updateCourse: async (id, formData) => {
    if (!id) throw new Error("Course ID is missing.");

    try {
      const data = new FormData();

      for (const [key, value] of formData.entries()) {
        data.append(key, value);
      }

      data.set("Id", String(id));

      const response = await api.put(
        "/Course/Update-Course",
        data
      );

      return response.data;

    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to update course.")
      );
    }
  },

  // 6. GET DRAFT COURSES
  getDraftCoursesList: async (pageNumber = 1, pageSize = 10) => {
    try {
      const response = await api.get(
        "/Course/Get-List-Draft-Course",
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
        getErrorMessage(error, "Failed to fetch draft courses.")
      );
    }
  },

  // 7. GET PUBLISHED COURSES
  getPublishedCoursesList: async (pageNumber = 1, pageSize = 10) => {
    try {
      const response = await api.get(
        "/Course/Get-List-Publish-Course",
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
        getErrorMessage(error, "Failed to fetch published courses.")
      );
    }
  },

  // 8. GET COURSE CURRICULUM
  getCourseCurriculum: async (courseId) => {
    if (!courseId) {
      throw new Error("Course ID is required.");
    }

    try {
      const response = await api.get(
        `/Course/${courseId}/curriculum`
      );

      return response.data;

    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to fetch course curriculum.")
      );
    }
  },

  // 9. CREATE SYLLABUS
  createSyllabus: async (payload) => {
    try {
      const response = await api.post(
        "/Course/Create-CourseSyllabus",
        payload
      );

      return response.data;

    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to create syllabus topic.")
      );
    }
  },

  // 10. GET SYLLABUS BY ID
  getSyllabusById: async (id) => {
    if (!id) {
      throw new Error("Syllabus ID is required.");
    }

    try {
      const response = await api.get(
        "/Course/CouseSyllabus",
        {
          params: { id },
        }
      );

      return response.data;

    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to fetch syllabus details.")
      );
    }
  },

  // 11. UPDATE SYLLABUS
  updateSyllabus: async (payload) => {
    try {
      const response = await api.put(
        "/Course/Update-CourseSyllabus",
        payload
      );

      return response.data;

    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to update syllabus topic.")
      );
    }
  },

  // 12. UPDATE SYLLABUS STATUS
  updateSyllabusStatus: async (id) => {
    if (!id) {
      throw new Error("Syllabus ID is required.");
    }

    try {
      const response = await api.put(
        "/Course/update-status-CourseSyllabus",
        null,
        {
          params: { Id: id },
        }
      );

      return response.data;

    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to update syllabus status.")
      );
    }
  },
};
