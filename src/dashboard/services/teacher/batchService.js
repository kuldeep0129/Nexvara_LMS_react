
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
const validateResponse = (data, fallbackMessage) => {
  if (data?.success === false || data?.Success === false) {
    throw new Error(
      data?.message ||
      data?.Message ||
      fallbackMessage
    );
  }

  return data;
};

// ==========================================
// FETCH TEACHER BATCHES
// ==========================================
const fetchMyBatches = async (status, pageNumber, pageSize) => {
  try {
    const response = await api.get(
      "/Teacher/Get-My-Active-Batches",
      {
        params: {
          PageNumber: pageNumber,
          PageSize: pageSize,
          Status: status,
        },
      }
    );

    return validateResponse(
      response.data,
      `Failed to fetch ${status} batches.`
    );
  } catch (error) {
    throw new Error(
      getErrorMessage(error, `Failed to fetch ${status} batches.`)
    );
  }
};

// ==========================================
// BATCH SERVICE
// ==========================================
export const batchService = {

  // 1. Get My Batches
  getMyBatches: (status = "Active", pageNumber = 1, pageSize = 10) =>
    fetchMyBatches(status, pageNumber, pageSize),

  // 2. Get My Upcoming Batches
  getMyUpcomingBatches: (status = "Upcoming", pageNumber = 1, pageSize = 10) =>
    fetchMyBatches(status, pageNumber, pageSize),

  // 3. Get My Completed Batches
  getMyCompletedBatches: (pageNumber = 1, pageSize = 10) =>
    fetchMyBatches("Completed", pageNumber, pageSize),

  // 4. Get Batch By ID
  getBatchById: async (batchId) => {
    if (!batchId) {
      throw new Error("Batch ID is required.");
    }

    try {
      const response = await api.get(
        `/Batch/Get-BatchById/${batchId}`
      );

      return validateResponse(
        response.data,
        "Failed to fetch batch details."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to fetch batch details.")
      );
    }
  },

  // 5. Get Batch Students
  getBatchStudents: async (batchId) => {
    if (!batchId) {
      throw new Error("Batch ID is required.");
    }

    try {
      const response = await api.get(
        `/Batch/Get-BatchStudents/${batchId}`
      );

      return validateResponse(
        response.data,
        "Failed to fetch students."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to fetch students.")
      );
    }
  },

  // 6. Get Batch Syllabus
  getBatchSyllabus: async (batchId) => {
    if (!batchId) {
      throw new Error("Batch ID is required.");
    }

    try {
      const response = await api.get(
        `/Batch/Get-BatchSyllabus/${batchId}`
      );

      return validateResponse(
        response.data,
        "Failed to fetch syllabus."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to fetch syllabus.")
      );
    }
  },

  // 7. Teacher Batch Overview
  getBatchOverview: async (batchId) => {
    if (!batchId) {
      throw new Error("Batch ID is required.");
    }

    try {
      const response = await api.get(
        `/Teacher/Get-Batch-Overview/${batchId}`
      );

      return validateResponse(
        response.data,
        "Failed to fetch batch overview."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to fetch batch overview.")
      );
    }
  },

  // 8. Upload Batch Material (FormData)
  uploadBatchMaterial: async (batchId, { title, moduleId, file }) => {
    if (!batchId) {
      throw new Error("Batch ID is required.");
    }

    if (!title?.trim()) {
      throw new Error("Material title is required.");
    }

    if (!file) {
      throw new Error("Please select a file.");
    }

    try {
      const formData = new FormData();

      formData.append("Title", title.trim());
      formData.append("File", file);

      if (moduleId) {
        formData.append("ModuleId", String(moduleId));
      }

      const response = await api.post(
        `/Teacher/Upload-Batch-Material/${batchId}`,
        formData
      );

      return validateResponse(
        response.data,
        "Failed to upload material."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to upload material.")
      );
    }
  },

  // 9. Create Course Material
  createCourseMaterial: async (formData) => {
    try {
      const response = await api.post(
        "/Course/Create-CourseMaterial",
        formData
      );

      return validateResponse(
        response.data,
        "Failed to create material."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to create material.")
      );
    }
  },

  // 10. Get Course Modules
  getCourseModules: async (pageNumber = 1, pageSize = 100, courseId) => {
    try {
      const params = {
        PageNumber: pageNumber,
        PageSize: pageSize,
      };

      if (courseId) {
        params.CourseId = courseId;
      }

      const response = await api.get(
        "/Course/Get-List-Course-Syllabus",
        { params }
      );

      return validateResponse(
        response.data,
        "Failed to fetch modules."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to fetch modules.")
      );
    }
  },

  // 11. Update Course Material Status
  updateCourseMaterialStatus: async (id) => {
    if (!id) {
      throw new Error("Material ID is required.");
    }

    try {
      const response = await api.put(
        "/Course/update-status-CourseMaterial",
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

  // 12. Get Course Material By ID
  getCourseMaterialById: async (id) => {
    if (!id) {
      throw new Error("Material ID is required.");
    }

    try {
      const response = await api.get(
        "/Course/CouseMaterial",
        {
          params: { Id: id },
        }
      );

      return validateResponse(
        response.data,
        "Failed to fetch material details."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to fetch material details.")
      );
    }
  },

  // 13. Update Course Material (FormData)
  updateCourseMaterial: async (formData) => {
    try {
      const response = await api.put(
        "/Course/Update-CourseMaterial",
        formData
      );

      return validateResponse(
        response.data,
        "Failed to update material."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to update material.")
      );
    }
  },

  // 14. Create Course Video (FormData)
  createCourseVideo: async (formData) => {
    if (!formData) {
      throw new Error("Video form data is required.");
    }

    try {
      const response = await api.post(
        "/LiveClass/Create-CourseVideo",
        formData
      );

      return validateResponse(
        response.data,
        "Failed to create course video."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to create course video.")
      );
    }
  },

  // 15. Get Batch Classes
  getBatchClasses: async (batchId) => {
    if (!batchId) {
      throw new Error("Batch ID is required.");
    }

    try {
      const response = await api.get(
        "/LiveClass/Get-List-CourseVideo",
        {
          params: {
            batchId: String(batchId),
          },
        }
      );

      return validateResponse(
        response.data,
        "Failed to fetch classes."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to fetch classes.")
      );
    }
  },

  // 16. Update Course Video (FormData)
  updateCourseVideo: async (formData) => {
    try {
      const response = await api.put(
        "/LiveClass/Update-CourseVideo",
        formData
      );

      return validateResponse(
        response.data,
        "Failed to update class."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to update class.")
      );
    }
  },

  // 17. Update Course Video Status
  updateCourseVideoStatus: async (id) => {
    if (!id) {
      throw new Error("Class ID is required.");
    }

    try {
      const response = await api.put(
        "/LiveClass/update-status-CourseVideo",
        null,
        {
          params: { Id: id },
        }
      );

      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(
          error,
          "Failed to update status / delete class."
        )
      );
    }
  },

  // 18. Get Student Course Videos
  getStudentCourseVideos: async (batchId) => {
    if (!batchId) {
      throw new Error("Batch ID is required.");
    }

    try {
      const response = await api.get(
        "/LiveClass/Get-Student-CourseVideo",
        {
          params: {
            batchId: String(batchId),
          },
        }
      );

      return validateResponse(
        response.data,
        "Failed to fetch student videos."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to fetch student videos.")
      );
    }
  },

  // ==========================================
  // STUDENT VIDEO PROGRESS APIs
  // ==========================================

  // 19. Get Video Progress
  getVideoProgress: async (videoId) => {
    if (!videoId) {
      throw new Error("Video ID is required.");
    }

    try {
      const response = await api.get(
        `/LiveClass/${videoId}`
      );

      return validateResponse(
        response.data,
        "Failed to fetch video progress."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to fetch video progress.")
      );
    }
  },

  // 20. Start Video Session
  startVideoSession: async (videoId) => {
    if (!videoId) {
      throw new Error("Video ID is required.");
    }

    try {
      const response = await api.post(
        "/LiveClass/StartSession",
        {
          videoId: Number(videoId),
        }
      );

      return validateResponse(
        response.data,
        "Failed to start video session."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to start video session.")
      );
    }
  },

  // 21. Save Video Progress
  saveVideoProgress: async (payload) => {
    if (!payload) {
      throw new Error("Progress payload is required.");
    }

    try {
      const response = await api.post(
        "/LiveClass/SaveProgress",
        payload
      );

      return validateResponse(
        response.data,
        "Failed to save video progress."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to save video progress.")
      );
    }
  },

  // 22. End Video Session
  endVideoSession: async (sessionId, reason = "Completed") => {
    if (!sessionId) {
      return null;
    }

    try {
      const response = await api.post(
        "/LiveClass/EndSession",
        null,
        {
          params: {
            sessionId: String(sessionId),
            reason: String(reason),
          },
        }
      );

      return validateResponse(
        response.data,
        "Failed to end video session."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to end video session.")
      );
    }
  },

  // ==========================================
  // ATTENDANCE APIs
  // ==========================================

  // 23. Get Batch Attendance Summary
  getBatchAttendanceSummary: async (batchId) => {
    if (!batchId) {
      throw new Error("Batch ID is required.");
    }

    try {
      const response = await api.get(
        `/Teacher/Get-List-AttendanceSummery/${batchId}/teacher`
      );

      return validateResponse(
        response.data,
        "Failed to fetch batch attendance summary."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(
          error,
          "Failed to fetch batch attendance summary."
        )
      );
    }
  },

  // 24. Get Particular Student Attendance Summary
  getParticularStudentAttendanceSummary: async (batchId, studentId) => {
    if (!batchId) {
      throw new Error("Batch ID is required.");
    }

    if (!studentId) {
      throw new Error("Student ID is required.");
    }

    try {
      const response = await api.get(
        `/Teacher/Get-List-Particular-Student/${studentId}/AttendanceSummary/${batchId}`
      );

      return validateResponse(
        response.data,
        "Failed to fetch student attendance summary."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(
          error,
          "Failed to fetch student attendance summary."
        )
      );
    }
  },

  // 25. Create Student Attendance
  createStudentAttendance: async (payload) => {
    if (!payload?.attendanceRecords?.length) {
      throw new Error("At least one attendance record is required.");
    }

    try {
      const response = await api.post(
        "/Teacher/Create-Student-Attendance",
        payload
      );

      return validateResponse(
        response.data,
        "Failed to mark attendance."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to mark attendance.")
      );
    }
  },

  // 26. Get Teacher Batch Class Sessions
  getTeacherBatchClassSessions: async (
    batchId,
    pageNumber = 1,
    pageSize = 100
  ) => {
    if (!batchId) {
      throw new Error("Batch ID is required.");
    }

    try {
      const response = await api.get(
        "/Teacher/Get-List-BatchClassSession",
        {
          params: {
            batchId: String(batchId),
            pageNumber: String(pageNumber),
            pageSize: String(pageSize),
          },
        }
      );

      return validateResponse(
        response.data,
        "Failed to fetch batch class sessions."
      );
    } catch (error) {
      throw new Error(
        getErrorMessage(
          error,
          "Failed to fetch batch class sessions."
        )
      );
    }
  },
};
