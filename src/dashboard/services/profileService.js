import api from "../../../src/services/api";


// ==========================================
// CREATE PROFILE FORMDATA
// ==========================================
const createProfileFormData = (id, formData = {}) => {
  const data = new FormData();

  // 1. Profile ID
  if (id && typeof id !== "object") {
    data.append("Id", String(id));
  }

  // 2. Profile Image
  if (formData.profileImage instanceof File) {
    data.append("ProfileImage", formData.profileImage);
  }

  // 3. Gender Mapping
  if (
    formData.gender !== undefined &&
    formData.gender !== null &&
    formData.gender !== ""
  ) {
    let genderString = formData.gender;

    if (genderString === "0") genderString = "Male";
    else if (genderString === "1") genderString = "Female";
    else if (genderString === "2") genderString = "Other";

    data.append("Gender", genderString);
  }

  // 4. Date of Birth (ISO 8601)
  let dobValue = formData.dateOfBirth;

  if (dobValue && dobValue.length === 10) {
    dobValue = new Date(dobValue).toISOString();
  }

  // 5. Other Profile Fields
  const fields = {
    DateOfBirth: dobValue,
    Qualification: formData.qualification,
    collegename: formData.collegeName,
    Address: formData.address,
    Passingyear: formData.passingYear,
    Experienceyear: formData.experienceYear,
    bio: formData.bio,
    specialization: formData.specialization,
  };

  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      data.append(key, String(value));
    }
  });

  return data;
};

// ==========================================
// PROFILE SERVICE
// ==========================================
export const profileService = {

  // ==========================================
  // GET APIs
  // ==========================================

  // Get Student Profile
  getStudentProfile: async (id) => {
    if (!id) {
      throw new Error("Student user ID is missing.");
    }

    try {
      const response = await api.get(
        "/Account/Get-ById-StudentProfile",
        {
          params: { id },
        }
      );

      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
        error.response?.data?.title ||
        error.message ||
        "Failed to fetch student profile."
      );
    }
  },

  // Get Teacher Profile
  getTeacherProfile: async (id) => {
    if (!id) {
      throw new Error("Teacher user ID is missing.");
    }

    try {
      const response = await api.get(
        "/Account/Get-ById-TeacherProfile",
        {
          params: { id },
        }
      );

      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
        error.response?.data?.title ||
        error.message ||
        "Failed to fetch teacher profile."
      );
    }
  },

  // ==========================================
  // UPDATE APIs
  // ==========================================

  // Update Student Profile
  updateStudentProfile: async (id, formData = {}) => {
    if (!id) {
      throw new Error("Student profile ID is missing.");
    }

    const data = createProfileFormData(id, formData);

    try {
      const response = await api.post(
        "/Account/Update-Student-Profile",
        data
      );

      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
        error.response?.data?.title ||
        error.message ||
        "Failed to update student profile."
      );
    }
  },

  // Update Teacher Profile
  updateTeacherProfile: async (id, formData = {}) => {
    if (!id) {
      throw new Error("Teacher profile ID is missing.");
    }

    const data = createProfileFormData(id, formData);

    try {
      const response = await api.post(
        "/Account/Update-Teacher-Profile",
        data
      );

      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
        error.response?.data?.title ||
        error.message ||
        "Failed to update teacher profile."
      );
    }
  },
};
