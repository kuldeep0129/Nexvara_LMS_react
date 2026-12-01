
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
// CREATE TEACHER FORMDATA
// ==========================================
const createTeacherFormData = (id, formData = {}) => {
  const data = new FormData();

  // Teacher ID
  if (id) {
    data.append("Id", String(id));
  }

  // Profile Image
  if (formData.profileImage instanceof File) {
    data.append("ProfileImage", formData.profileImage);
  }

  // Date of Birth
  let dobValue = formData.dateOfBirth;

  if (dobValue && dobValue.length === 10) {
    dobValue = new Date(dobValue).toISOString();
  }

  // Teacher DTO Fields
  const fields = {
    Qualification: formData.qualification,
    Experienceyear: formData.experienceYears,
    bio: formData.bio,
    specialization: formData.specialization,
    Passingyear: formData.passingYear,
  };

  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      data.append(key, String(value));
    }
  });

  return data;
};

// ==========================================
// TEACHER SERVICE
// ==========================================
export const teacherService = {

  // 1. Get Teachers List
  getTeachersList: async (pageNumber = 1, pageSize = 10) => {
    try {
      const response = await api.get(
        "/Account/Get-List-TeacherProfile",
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
        getErrorMessage(error, "Failed to fetch teachers list.")
      );
    }
  },

  // 2. Get Teacher By ID
  getTeacherById: async (id) => {
    if (!id) {
      throw new Error("Teacher ID is missing.");
    }

    try {
      const response = await api.get(
        "/Account/Get-ById-TeacherProfile",
        {
          params: { Id: id },
        }
      );

      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to fetch teacher details.")
      );
    }
  },

  // 3. Update Teacher Profile
  updateTeacher: async (id, formData = {}) => {
    if (!id) {
      throw new Error("Teacher ID is missing.");
    }

    const data = createTeacherFormData(id, formData);

    try {
      const response = await api.post(
        "/Account/Update-Teacher-Profile",
        data
      );

      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to update teacher.")
      );
    }
  },

  // 4. Toggle Teacher Status
  toggleTeacherStatus: async (id) => {
    if (!id) {
      throw new Error("Teacher ID is missing.");
    }

    try {
      const response = await api.put(
        "/Account/Update-Status-Teacher-Profile",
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
};
