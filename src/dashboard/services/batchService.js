import api from "../../../src/services/api";

// const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'https://localhost:7081/api').replace(/\/+$/, '');
// const getToken = () => localStorage.getItem('token');

// const getHeaders = () => {
//   const token = getToken();
//   return {
//     'Accept': 'application/json',
//     'Content-Type': 'application/json', // POST requests ke liye zaroori hai
//     ...(token ? { Authorization: `Bearer ${token}` } : {}),
//   };
// };

const getErrorMessage = (error, fallback) => {
  const data = error.response?.data;

  if (data?.errors) {
    return Object.entries(data.errors)
      .map(([field, messages]) =>
        `${field}: ${Array.isArray(messages) ? messages.join(", ") : messages}`
      )
      .join(" | ");
  }

  return data?.message || data?.title || error.message || fallback;
};


export const batchService = {
  // 1. Get All Batches
 getBatchesList: async (pageNumber = 1, pageSize = 10) => {
    try {
      const response = await api.get("/Batch/Get-List-Batch", {
        params: {
          PageNumber: pageNumber,
          PageSize: pageSize,
        },
      });

      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to fetch batches.")
      );
    }
  },

  // 2. Create New Batch
  createBatch: async (batchData) => {
    try {
      const response = await api.post(
        "/Batch/Create-Batch",
        batchData
      );

      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to create batch.")
      );
    }
  },


getBatchById: async (id) => {
    if (!id) throw new Error("Batch ID is missing.");

    try {
      const response = await api.get(
        `/Batch/Get-ById-Batch/${id}`
      );

      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to fetch batch details.")
      );
    }
  },


    updateBatch: async (id, data) => {
    if (!id) throw new Error("Batch ID is missing.");

    try {
      const response = await api.put(
        `/Batch/Update-Batch/${id}`,
        data
      );

      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to update batch.")
      );
    }
  },

   deleteBatch: async (id) => {
    if (!id) throw new Error("Batch ID is missing.");

    try {
      const response = await api.delete(
        `/Batch/Delete-Batch/${id}`
      );

      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to delete/archive batch.")
      );
    }
  },


   togglePublishBatch: async (id, currentPublishStatus) => {
    if (!id) throw new Error("Batch ID is missing.");

    const payload = {
      isPublished: !currentPublishStatus,
    };

    try {
      const response = await api.patch(
        `/Batch/Update-BatchStatus/${id}/publish`,
        payload
      );

      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to toggle publish status.")
      );
    }
  },


    updateBatchStatus: async (id, statusValue) => {
    if (!id) throw new Error("Batch ID is missing.");

    const payload = {
      status: Number(statusValue),
    };

    try {
      const response = await api.patch(
        `/Batch/Update-BatchStatus/${id}/status`,
        payload
      );

      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to update batch status.")
      );
    }
  },
  // ==========================================
  // Future APIs for actions (Uncomment when available)
  // ==========================================
  
  // togglePublish: async (id) => {
  //   const response = await fetch(`${API_BASE}/Batch/Toggle-Publish?Id=${id}`, {
  //     method: 'PUT', headers: getHeaders(),
  //   });
  //   return response.json();
  // },

  // changeStatus: async (id, status) => {
  //   const response = await fetch(`${API_BASE}/Batch/Change-Status`, {
  //     method: 'PUT',
  //     headers: getHeaders(),
  //     body: JSON.stringify({ id, status })
  //   });
  //   return response.json();
  // },

  // archiveBatch: async (id) => {
  //   const response = await fetch(`${API_BASE}/Batch/Archive?Id=${id}`, {
  //     method: 'DELETE', headers: getHeaders(),
  //   });
  //   return response.json();
  // }
};