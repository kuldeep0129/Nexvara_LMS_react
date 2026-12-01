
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
// CREATE STUDENT FORMDATA
// ==========================================
const createStudentFormData = (id, formData = {}) => {
  const data = new FormData();

  // Student ID
  if (id) {
    data.append("Id", String(id));
  }

  // Profile Image
  if (formData.profileImage instanceof File) {
    data.append("ProfileImage", formData.profileImage);
  }

  // Gender Mapping
  let genderValue = formData.gender;

  if (genderValue === "0" || genderValue === "Male") {
    genderValue = "Male";
  } else if (genderValue === "1" || genderValue === "Female") {
    genderValue = "Female";
  } else if (genderValue === "2" || genderValue === "Other") {
    genderValue = "Other";
  }

  // Date of Birth
  let dobValue = formData.dateOfBirth;

  if (dobValue && dobValue.length === 10) {
    dobValue = new Date(dobValue).toISOString();
  }

  // Backend DTO Fields
  const fields = {
    Gender: genderValue,
    DateOfBirth: dobValue,
    Qualification: formData.qualification,
    collegename: formData.collegeName,
    Address: formData.address,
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
// STUDENT SERVICE
// ==========================================
export const studentService = {

  // 1. Get Students List
  getStudentsList: async (pageNumber = 1, pageSize = 10) => {
    try {
      const response = await api.get(
        "/Account/Get-List-StudentProfile",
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
        getErrorMessage(error, "Failed to fetch students list.")
      );
    }
  },

  // 2. Get Student By ID
  getStudentById: async (id) => {
    if (!id) {
      throw new Error("Student ID is missing for GET request.");
    }

    try {
      const response = await api.get(
        "/Account/Get-ById-StudentProfile",
        {
          params: { Id: id },
        }
      );

      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to fetch student details.")
      );
    }
  },

  // 3. Update Student
  updateStudent: async (id, formData = {}) => {
    if (!id) {
      throw new Error("Student ID is missing for UPDATE request.");
    }

    const data = createStudentFormData(id, formData);

    try {
      const response = await api.post(
        "/Account/Update-Student-Profile",
        data
      );

      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Failed to update student.")
      );
    }
  },

  // 4. Toggle Student Status
  toggleStudentStatus: async (id) => {
    if (!id) {
      throw new Error("Student ID is missing for TOGGLE request.");
    }

    try {
      const response = await api.put(
        "/Account/Update-Status-Student-Profile",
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
