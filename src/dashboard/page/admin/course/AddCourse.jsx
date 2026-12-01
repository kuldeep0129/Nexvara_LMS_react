
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Save,
  Loader2,
  ArrowLeft,
  Image as ImageIcon,
  Layout,
  Settings,
  CheckCircle2,
  Star,
  UploadCloud,
  X,
  IndianRupee,
  ShieldCheck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { courseService } from "../../../services/courseService";
import ToastNotification from "../../../../ui/ToastNotification";

const initialFormData = {
  title: "",
  slug: "",
  summary: "",
  points: "",
  technologies: "",
  description: "",
  duration: "",
  demand: "",
  star: "5",
  level: "Beginner",
  isPublished: false,
  sortOrder: 0,
  isFeatured: false,
  icon: "",
  colorCode: "#7c3aed",
  softColorCode: "#f3f0fa",
  accessType: "1",
  price: "0",
};

const generateSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export default function AddCourse() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialFormData);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [isSaving, setIsSaving] = useState(false);
  const [isSlugManual, setIsSlugManual] = useState(false);

  const [toast, setToast] = useState({
    visible: false,
    type: "success",
    title: "",
    message: "",
  });

  const showToast = (type, title, message) => {
    setToast({
      visible: true,
      type,
      title,
      message,
    });
  };

  const closeToast = () => {
    setToast((prev) => ({
      ...prev,
      visible: false,
    }));
  };

  // Cleanup image preview URL
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Handle all input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    const finalValue = type === "checkbox" ? checked : value;

    if (name === "title") {
      setFormData((prev) => ({
        ...prev,
        title: value,
        slug: isSlugManual ? prev.slug : generateSlug(value),
      }));
      return;
    }

    if (name === "slug") {
      setIsSlugManual(true);

      setFormData((prev) => ({
        ...prev,
        slug: generateSlug(value),
      }));
      return;
    }

    if (name === "accessType") {
      setFormData((prev) => ({
        ...prev,
        accessType: value,
        price: value === "1" ? "0" : prev.price === "0" ? "" : prev.price,
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: finalValue,
    }));
  };

  // Reset slug to automatic mode
  const resetSlug = () => {
    setIsSlugManual(false);

    setFormData((prev) => ({
      ...prev,
      slug: generateSlug(prev.title),
    }));
  };

  // Image upload
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("error", "Invalid File", "Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast("error", "File Too Large", "Maximum image size is 5MB.");
      e.target.value = "";
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  // Build backend FormData
  const buildFormData = () => {
    const data = new FormData();

    // Use backend property names
    data.append("Title", formData.title.trim());
    data.append("Slug", formData.slug.trim());
    data.append("Summary", formData.summary.trim());

    data.append("Points", formData.points || "");
    data.append("Technologies", formData.technologies || "");
    data.append("Description", formData.description || "");
    data.append("Duration", formData.duration || "");
    data.append("Demand", formData.demand || "");

    data.append("Star", String(formData.star));
    data.append("Level", formData.level);

    data.append("IsPublished", String(formData.isPublished));
    data.append("SortOrder", String(formData.sortOrder));
    data.append("IsFeatured", String(formData.isFeatured));

    data.append("Icon", formData.icon || "");
    data.append("ColorCode", formData.colorCode);
    data.append("SoftColorCode", formData.softColorCode);

    data.append("AccessType", String(formData.accessType));
    data.append("Price", String(formData.price));

    if (imageFile) {
      data.append("ImageUrl", imageFile, imageFile.name);
    }

    return data;
  };

  // Validate form
  const validateForm = () => {
    if (!formData.title.trim()) {
      showToast("error", "Validation Error", "Course title is required.");
      return false;
    }

    if (!formData.slug.trim()) {
      showToast("error", "Validation Error", "Course slug is required.");
      return false;
    }

    if (!formData.summary.trim()) {
      showToast("error", "Validation Error", "Course summary is required.");
      return false;
    }

    if (
      formData.accessType === "2" &&
      (!formData.price || Number(formData.price) <= 0)
    ) {
      showToast("error", "Validation Error", "Enter a valid course price.");
      return false;
    }

    if (
      !Number.isFinite(Number(formData.sortOrder)) ||
      Number(formData.sortOrder) < 0
    ) {
      showToast("error", "Validation Error", "Enter a valid sort order.");
      return false;
    }

    return true;
  };

  // Submit course
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSaving) return;

    if (!validateForm()) return;

    setIsSaving(true);

    try {
      const data = buildFormData();

      // Debug: Verify required fields before API request
      console.log("========== CREATE COURSE ==========");
      console.log("Title:", data.get("Title"));
      console.log("Slug:", data.get("Slug"));

      for (const [key, value] of data.entries()) {
        console.log(
          key,
          value instanceof File ? value.name : value
        );
      }

      const response = await courseService.createCourse(data);

      console.log("Course Created:", response);

      showToast(
        "success",
        "Course Created!",
        response?.message || "Course created successfully."
      );

      setTimeout(() => {
        navigate("/admin/courses");
      }, 1500);
    } catch (error) {
      console.error("Create Course Error:", error);

      showToast(
        "error",
        "Creation Failed",
        error.message || "Unable to create course."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4 },
    },
  };

  const inputClass =
    "w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:border-[#7c3aed] outline-none transition-colors";

  const labelClass =
    "text-sm font-semibold text-gray-700 mb-1.5 block";

  return (
    <>
      <ToastNotification
        isVisible={toast.visible}
        type={toast.type}
        title={toast.title}
        message={toast.message}
        onClose={closeToast}
      />

      <motion.div
        initial="hidden"
        animate="visible"
        variants={{
          visible: { transition: { staggerChildren: 0.1 } },
        }}
        className="p-6 max-w-5xl mx-auto space-y-6"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="p-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50"
            >
              <ArrowLeft size={20} className="text-gray-600" />
            </button>

            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                Create New Course
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                Add a new course to the platform.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* SECTION 1: BASIC INFORMATION */}
          <motion.div
            variants={fadeInUp}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5"
          >
            <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
              <Layout className="text-[#7c3aed]" size={20} />
              <h2 className="text-lg font-bold text-gray-800">
                Basic Information
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              <div>
                <label className={labelClass}>Course Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className={inputClass}
                  placeholder="e.g. Full Stack Web Development"
                />
              </div>

              <div>
                <label className={labelClass}>Slug (URL) *</label>

                <div className="flex gap-2">
                  <input
                    type="text"
                    name="slug"
                    value={formData.slug}
                    onChange={handleChange}
                    required
                    className={inputClass}
                    placeholder="full-stack-web-development"
                  />

                  <button
                    type="button"
                    onClick={resetSlug}
                    title="Generate slug from title"
                    className="px-3 rounded-xl border border-gray-200 hover:bg-gray-50 text-sm"
                  >
                    Auto
                  </button>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>Summary *</label>
                <input
                  type="text"
                  name="summary"
                  value={formData.summary}
                  onChange={handleChange}
                  required
                  className={inputClass}
                  placeholder="Short summary of the course..."
                />
              </div>

         {/*     <div className="md:col-span-2">
                <label className={labelClass}>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  className={inputClass}
                  placeholder="Detailed description of the course..."
                />
              </div>   */}
            </div>
          </motion.div>

          {/* SECTION 2: COURSE DETAILS */}
          <motion.div
            variants={fadeInUp}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5"
          >
            <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
              <ImageIcon className="text-[#7c3aed]" size={20} />
              <h2 className="text-lg font-bold text-gray-800">
                Details, Media & Pricing
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {/* IMAGE */}
              <div className="md:col-span-2">
                <label className={labelClass}>Course Thumbnail</label>

                {!imagePreview ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:bg-gray-50 relative cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />

                    <UploadCloud
                      className="mx-auto text-gray-400 mb-2"
                      size={32}
                    />

                    <p className="text-sm text-gray-600 font-medium">
                      Click to upload or drag and drop
                    </p>

                    <p className="text-xs text-gray-400 mt-1">
                      PNG, JPG, WEBP or GIF (max. 5MB)
                    </p>
                  </div>
                ) : (
                  <div className="relative w-full max-w-sm rounded-xl overflow-hidden border">
                    <img
                      src={imagePreview}
                      alt="Course Preview"
                      className="w-full h-48 object-cover"
                    />

                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className={labelClass}>Duration</label>
                <input
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="e.g. 6 weeks"
                />
              </div>

              <div>
                <label className={labelClass}>Level</label>
                <select
                  name="level"
                  value={formData.level}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Technologies (Comma separated)
                </label>
                <input
                  name="technologies"
                  value={formData.technologies}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="React, ASP.NET Core, SQL Server"
                />
              </div>

              <div>
                <label className={labelClass}>
                  Key Points (Comma separated)
                </label>
                <input
                  name="points"
                  value={formData.points}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Project based, Job ready"
                />
              </div>

              <div>
                <label className={labelClass}>Demand</label>
                <input
                  name="demand"
                  value={formData.demand}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="e.g. High"
                />
              </div>

              {/* ACCESS TYPE */}
              <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-5 p-4 bg-purple-50 rounded-xl border border-purple-100">

                <div>
                  <label className={labelClass}>Course Access Type *</label>

                  <div className="flex gap-4">

                    <label className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg border-2 cursor-pointer ${
                      formData.accessType === "1"
                        ? "border-[#7c3aed] bg-white text-[#7c3aed] font-bold"
                        : "border-transparent bg-white/50 text-gray-500"
                    }`}>
                      <input
                        type="radio"
                        name="accessType"
                        value="1"
                        checked={formData.accessType === "1"}
                        onChange={handleChange}
                        className="hidden"
                      />
                      <ShieldCheck size={18} />
                      Free
                    </label>

                    <label className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg border-2 cursor-pointer ${
                      formData.accessType === "2"
                        ? "border-[#7c3aed] bg-white text-[#7c3aed] font-bold"
                        : "border-transparent bg-white/50 text-gray-500"
                    }`}>
                      <input
                        type="radio"
                        name="accessType"
                        value="2"
                        checked={formData.accessType === "2"}
                        onChange={handleChange}
                        className="hidden"
                      />
                      <IndianRupee size={18} />
                      Paid
                    </label>
                  </div>
                </div>

                <AnimatePresence>
                  {formData.accessType === "2" && (
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                    >
                      <label className={labelClass}>
                        Course Price (₹) *
                      </label>

                      <div className="relative">
                        <IndianRupee
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                          size={18}
                        />

                        <input
                          type="number"
                          name="price"
                          value={formData.price}
                          onChange={handleChange}
                          min="1"
                          required={formData.accessType === "2"}
                          className={`${inputClass} pl-10 bg-white`}
                          placeholder="e.g. 4999"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* RATING */}
              <div>
                <label className={labelClass}>Course Rating</label>

                <div className="flex items-center gap-1 h-[42px]">
                  {[1, 2, 3, 4, 5].map((starValue) => (
                    <button
                      key={starValue}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          star: String(starValue),
                        }))
                      }
                      className="p-1 hover:scale-110"
                    >
                      <Star
                        size={24}
                        className={
                          Number(formData.star) >= starValue
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-300"
                        }
                      />
                    </button>
                  ))}

                  <span className="ml-2 text-sm text-gray-500">
                    ({formData.star} / 5)
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* SECTION 3: SETTINGS */}
          <motion.div
            variants={fadeInUp}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5"
          >
            <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
              <Settings className="text-[#7c3aed]" size={20} />
              <h2 className="text-lg font-bold text-gray-800">
                Appearance & Settings
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              <div>
                <label className={labelClass}>Primary Color</label>

                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    name="colorCode"
                    value={formData.colorCode}
                    onChange={handleChange}
                    className="w-12 h-12 rounded cursor-pointer"
                  />

                  <input
                    value={formData.colorCode}
                    readOnly
                    className={`${inputClass} bg-gray-50`}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Soft Color</label>

                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    name="softColorCode"
                    value={formData.softColorCode}
                    onChange={handleChange}
                    className="w-12 h-12 rounded cursor-pointer"
                  />

                  <input
                    value={formData.softColorCode}
                    readOnly
                    className={`${inputClass} bg-gray-50`}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Icon Name/Class</label>
                <input
                  name="icon"
                  value={formData.icon}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="e.g. FaCode"
                />
              </div>

              <div>
                <label className={labelClass}>Sort Order</label>
                <input
                  type="number"
                  name="sortOrder"
                  min="0"
                  value={formData.sortOrder}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              {/* PUBLISH & FEATURED */}
              <div className="md:col-span-2 flex flex-col sm:flex-row gap-6 mt-2">

                <label className="flex items-center gap-3 cursor-pointer">
                  <div className={`relative inline-flex items-center h-6 w-11 rounded-full ${
                    formData.isPublished ? "bg-green-500" : "bg-gray-300"
                  }`}>
                    <input
                      type="checkbox"
                      name="isPublished"
                      checked={formData.isPublished}
                      onChange={handleChange}
                      className="hidden"
                    />

                    <span className={`inline-block w-4 h-4 transform bg-white rounded-full ${
                      formData.isPublished ? "translate-x-6" : "translate-x-1"
                    }`} />
                  </div>

                  <span className="text-sm font-semibold text-gray-700">
                    Publish Immediately
                  </span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <div className={`relative inline-flex items-center h-6 w-11 rounded-full ${
                    formData.isFeatured ? "bg-blue-500" : "bg-gray-300"
                  }`}>
                    <input
                      type="checkbox"
                      name="isFeatured"
                      checked={formData.isFeatured}
                      onChange={handleChange}
                      className="hidden"
                    />

                    <span className={`inline-block w-4 h-4 transform bg-white rounded-full ${
                      formData.isFeatured ? "translate-x-6" : "translate-x-1"
                    }`} />
                  </div>

                  <span className="text-sm font-semibold text-gray-700">
                    Mark as Featured
                  </span>
                </label>

              </div>
            </div>
          </motion.div>

          {/* SUBMIT */}
          <motion.div
            variants={fadeInUp}
            className="flex justify-end gap-3 pt-4"
          >
            <button
              type="button"
              onClick={() => navigate(-1)}
              disabled={isSaving}
              className="px-6 py-3 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="bg-[#7c3aed] hover:bg-[#6d28d9] text-white px-8 py-3 rounded-xl font-semibold flex items-center gap-2 shadow-lg shadow-purple-500/30 transition-all disabled:opacity-70"
            >
              {isSaving ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <CheckCircle2 size={18} />
              )}

              {isSaving ? "Creating Course..." : "Create Course"}
            </button>
          </motion.div>

        </form>
      </motion.div>
    </>
  );
}
