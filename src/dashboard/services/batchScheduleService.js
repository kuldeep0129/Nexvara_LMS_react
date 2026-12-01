// const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'https://localhost:7081/api').replace(/\/+$/, '');
// const getToken = () => localStorage.getItem('token');

// const getHeaders = () => {
//   const token = getToken();
//   return {
//     'Accept': 'application/json',
//     'Content-Type': 'application/json',
//     ...(token ? { Authorization: `Bearer ${token}` } : {}),
//   };
// };

import api from "../../../src/services/api";

const getErrorMessage = (error, fallback) => {
  const data = error.response?.data;

  if (data?.errors) {
    return Object.entries(data.errors)
      .map(([field, messages]) =>
        `${field}: ${
          Array.isArray(messages)
            ? messages.join(", ")
            : messages
        }`
      )
      .join(" | ");
  }
  return (
    data?.message ||
    data?.title ||
    error.message ||
    fallback
  );
};

export const batchScheduleService = {
  // 1. Get Schedules List with Filters
  getSchedulesList: async (params = {}) => {
    try {
      const response = await api.get(
        "/Batch/Get-List-batch-schedules",
        {
          params: {
            PageNumber: params.pageNumber || 1,
            PageSize: params.pageSize || 10,

            ...(params.search && {
              Search: params.search,
            }),

            ...(params.batchId && {
              BatchId: params.batchId,
            }),

            ...(params.dayOfWeek !== undefined &&
              params.dayOfWeek !== "" && {
                DayOfWeek: params.dayOfWeek,
              }),

            ...(params.isActive !== undefined &&
              params.isActive !== "" && {
                IsActive: params.isActive,
              }),

            ...(params.sortBy && {
              SortBy: params.sortBy,
            }),

            ...(params.sortDescending !== undefined && {
              SortDescending: params.sortDescending,
            }),
          },
        }
      );

      return response.data;

    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to fetch schedules.")
      );
    }
  },


  // 2. Toggle Schedule Status
  toggleScheduleStatus: async (batchId, scheduleId) => {
    if (!batchId || !scheduleId) {
      throw new Error(
        "Batch ID and Schedule ID are required."
      );
    }

    try {
      const response = await api.patch(
        "/Batch/Update-Status-BatchSchedule",
        null,
        {
          params: {
            batchId,
            scheduleId,
          },
        }
      );

      return response.data;

    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to update status.")
      );
    }
  },



   // 3. Create Schedule
  createSchedule: async (batchId, payload) => {
    if (!batchId) {
      throw new Error("Batch ID is required.");
    }

    try {
      const response = await api.post(
        `/Batch/Create-Batch/${batchId}/schedules`,
        payload
      );

      return response.data;

    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to create schedule.")
      );
    }
  },



  // Get Schedule By Id (For Edit Modal)
  getScheduleById: async (id) => {
    if (!id) {
      throw new Error("Schedule ID is required.");
    }

    try {
      const response = await api.get(
        `/Batch/Get-ById-BatchSchedule/${id}`
      );

      return response.data;

    } catch (error) {
      throw new Error(
        getErrorMessage(
          error,
          "Failed to fetch schedule details."
        )
      );
    }
  },

  // 5. Update Schedule
  updateSchedule: async (batchId, scheduleId, payload) => {
    if (!batchId || !scheduleId) {
      throw new Error(
        "Batch ID and Schedule ID are required."
      );
    }

    try {
      const response = await api.patch(
        `/Batch/Update-batches/${batchId}/schedules/${scheduleId}`,
        payload
      );

      return response.data;

    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to update schedule.")
      );
    }
  },

    // 6. Get Schedules By Batch ID
  getSchedulesByBatchId: async (batchId) => {
    if (!batchId) {
      throw new Error("Batch ID is required.");
    }

    try {
      const response = await api.get(
        `/Batch/Get-ByID-BatchList/${batchId}/schedules`
      );

      return response.data;

    } catch (error) {
      throw new Error(
        getErrorMessage(
          error,
          "Failed to fetch batch schedules."
        )
      );
    }
  },
};