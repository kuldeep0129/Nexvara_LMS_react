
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
// TEACHER ASSIGN SERVICE
// ==========================================
export const teacherAssignService = {

  // 1. Get Teacher Assignments List
  getTeacherAssignments: async (requestVm) => {
    try {
      const response = await api.get(
        "/Teacher/Get-List-BatchTeacher-Assign-Admin",
        {
          params: {
            PageNumber: requestVm.PageNumber,
            PageSize: requestVm.PageSize,
            Status: requestVm.Status,
          },
        }
      );

      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to fetch assignments.")
      );
    }
  },

  // 2. Get All Teachers for Dropdown
  getAllTeachers: async () => {
    try {
      const response = await api.get(
        "/Teacher/Get-List-Teacher-IdName"
      );

      const data = response.data;

      // API response: { data: [...] } OR direct array
      return data?.data || data || [];
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to fetch teachers list.")
      );
    }
  },

  // 3. Assign Teacher to Batch
  assignTeacherToBatch: async (batchId, payload) => {
    try {
      const response = await api.post(
        `/Teacher/Create-AssignBatch/${batchId}/teachers`,
        payload
      );

      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to assign teacher.")
      );
    }
  },

  // 4. Get Teachers Assigned to Batch
  getBatchTeachers: async (batchId) => {
    try {
      const response = await api.get(
        `/Teacher/Get-List-Batch/${batchId}/teachers`
      );

      const data = response.data;

      // API response: { data: [...] } OR direct array
      return data?.data || data || [];
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to fetch batch teachers.")
      );
    }
  },

  // 5. Update Teacher Assignment Status
  updateTeacherStatus: async (batchId, teacherId) => {
    try {
      const response = await api.patch(
        `/Teacher/Update-BatchAssign/${batchId}/teachers/${teacherId}/status`
      );

      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to update teacher status.")
      );
    }
  },
};
