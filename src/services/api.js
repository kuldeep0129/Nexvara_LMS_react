
import axios from "axios";

// =====================================================
// 1. BASE CONFIGURATION
// =====================================================

const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "https://localhost:7081/api"
).replace(/\/+$/, "");

const REQUEST_TIMEOUT = 30000;
const REFRESH_TIMEOUT = 15000;

const api = axios.create({
  baseURL: BASE_URL,
  timeout: REQUEST_TIMEOUT,
  headers: {
    Accept: "application/json",
  },
});

// =====================================================
// 2. PUBLIC API CONFIGURATION
// =====================================================

const PUBLIC_PATHS = [
  "/WebstiteUI/",
  "/Account/Login-User",
  "/Account/Register",
  "/Account/Forgot-Password",
  "/Account/Reset-Password",
  "/Account/refresh-Token",
];

const isPublicRequest = (config) => {
  const url = config?.url || "";

  return PUBLIC_PATHS.some((path) =>
    url.toLowerCase().includes(path.toLowerCase())
  );
};

// =====================================================
// 3. SESSION REPLACED DETECTION
// =====================================================

const isSessionReplaced = (error) =>
  error?.response?.headers?.["x-session-status"] === "replaced" ||
  error?.response?.data?.message === "SESSION_REPLACED";

// =====================================================
// 4. SESSION MANAGEMENT
// =====================================================

export const clearSession = (reason = "expired") => {
  localStorage.removeItem("token");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("accessToken");
  localStorage.removeItem("user");

  window.dispatchEvent(
    new CustomEvent("auth:logout", {
      detail: { reason },
    })
  );
};

// =====================================================
// 5. JWT EXPIRY
// =====================================================

const getTokenExpiry = (token) => {
  try {
    const payloadPart = token.split(".")[1];

    if (!payloadPart) return null;

    let base64 = payloadPart
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    while (base64.length % 4) {
      base64 += "=";
    }

    const payload = JSON.parse(atob(base64));

    return payload.exp ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
};

// =====================================================
// 6. UNIVERSAL REQUEST BODY DETECTION
// =====================================================

const isFormData = (data) =>
  typeof FormData !== "undefined" &&
  data instanceof FormData;

const isBlob = (data) =>
  typeof Blob !== "undefined" &&
  data instanceof Blob;

const isURLSearchParams = (data) =>
  typeof URLSearchParams !== "undefined" &&
  data instanceof URLSearchParams;

const isBinaryData = (data) =>
  isBlob(data) ||
  (typeof ArrayBuffer !== "undefined" &&
    (data instanceof ArrayBuffer ||
      ArrayBuffer.isView(data)));

const isNativeBody = (data) =>
  isFormData(data) ||
  isBlob(data) ||
  isURLSearchParams(data) ||
  isBinaryData(data);

// Automatically configure request Content-Type.
const configureRequestContentType = (config) => {
  const data = config.data;

  config.headers = config.headers || {};

  // GET / DELETE without body
  if (data === undefined || data === null) {
    delete config.headers["Content-Type"];
    delete config.headers["content-type"];
    return;
  }

  // FormData: browser will generate multipart boundary.
  if (isFormData(data)) {
    delete config.headers["Content-Type"];
    delete config.headers["content-type"];
    return;
  }

  // Blob: use its MIME type when available.
  if (isBlob(data)) {
    if (data.type) {
      config.headers["Content-Type"] = data.type;
    } else {
      delete config.headers["Content-Type"];
    }
    return;
  }

  // URLSearchParams
  if (isURLSearchParams(data)) {
    config.headers["Content-Type"] =
      "application/x-www-form-urlencoded;charset=UTF-8";
    return;
  }

  // Binary data
  if (isBinaryData(data)) {
    config.headers["Content-Type"] =
      "application/octet-stream";
    return;
  }

  // Plain objects and arrays: JSON.
  if (typeof data === "object") {
    config.headers["Content-Type"] = "application/json";
    return;
  }

  // Primitive values.
  config.headers["Content-Type"] = "application/json";
};

// =====================================================
// 7. TOKEN REFRESH MANAGEMENT
// =====================================================

let refreshPromise = null;

const doRefresh = async () => {
  const refreshToken = localStorage.getItem("refreshToken");

  if (!refreshToken) {
    clearSession("expired");
    throw new Error("Refresh token not found.");
  }

  let user = null;

  try {
    user = JSON.parse(
      localStorage.getItem("user") || "null"
    );
  } catch {
    clearSession("expired");
    throw new Error("Invalid user session.");
  }

  const refreshExpiry = user?.refreshTokenExpiresAt
    ? new Date(user.refreshTokenExpiresAt).getTime()
    : null;

  if (
    refreshExpiry &&
    (!Number.isFinite(refreshExpiry) ||
      refreshExpiry <= Date.now())
  ) {
    clearSession("expired");
    throw new Error("Refresh token expired.");
  }

  try {
    // Plain axios prevents interceptor recursion.
    const response = await axios.post(
      `${BASE_URL}/Account/refresh-Token`,
      refreshToken,
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        timeout: REFRESH_TIMEOUT,
      }
    );

    const result =
      response.data?.data ??
      response.data?.Data;

    if (
      response.data?.success === false ||
      !result?.accessToken ||
      !result?.refreshToken
    ) {
      clearSession("expired");

      throw new Error(
        response.data?.message ||
        "Token refresh failed."
      );
    }

    localStorage.setItem(
      "token",
      result.accessToken
    );

    localStorage.setItem(
      "refreshToken",
      result.refreshToken
    );

    const updatedUser = {
      ...(user || {}),
      ...result,
    };

    localStorage.setItem(
      "user",
      JSON.stringify(updatedUser)
    );

    return result.accessToken;

  } catch (error) {
    const status = error?.response?.status;

    if (isSessionReplaced(error)) {
      clearSession("session_replaced");
    } else if (
      status === 400 ||
      status === 401 ||
      status === 403
    ) {
      clearSession("expired");
    }

    // Network errors and timeout do not automatically logout.
    throw error;
  }
};

// =====================================================
// 8. SHARED REFRESH PROMISE
// =====================================================

export const refreshAccessToken = () => {
  if (!refreshPromise) {
    refreshPromise = doRefresh().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
};

// =====================================================
// 9. REQUEST INTERCEPTOR
// =====================================================

api.interceptors.request.use(
  async (config) => {

    // Configure JSON / FormData / binary automatically.
    configureRequestContentType(config);

    // Public APIs do not require authentication.
    if (isPublicRequest(config)) {
      return config;
    }

    let token = localStorage.getItem("token");

    if (token) {
      const expiry = getTokenExpiry(token);

      // Refresh 30 seconds before expiry.
      if (
        expiry &&
        expiry <= Date.now() + 30000
      ) {
        token = await refreshAccessToken();
      }

      config.headers = config.headers || {};

      config.headers.Authorization =
        `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// =====================================================
// 10. RESPONSE INTERCEPTOR
// =====================================================

api.interceptors.response.use(
  (response) => response,

  async (error) => {

    // Cancelled request.
    if (
      axios.isCancel(error) ||
      error.code === "ERR_CANCELED"
    ) {
      return Promise.reject(error);
    }

    const originalRequest = error.config;

    const isProtected =
      originalRequest &&
      !isPublicRequest(originalRequest);

    // Session replaced.
    if (
      error.response?.status === 401 &&
      isProtected &&
      isSessionReplaced(error)
    ) {
      clearSession("session_replaced");

      return Promise.reject(error);
    }

    // Refresh only once after 401.
    if (
      error.response?.status === 401 &&
      isProtected &&
      !originalRequest._retry &&
      localStorage.getItem("refreshToken")
    ) {
      originalRequest._retry = true;

      try {
        const newToken =
          await refreshAccessToken();

        originalRequest.headers =
          originalRequest.headers || {};

        originalRequest.headers.Authorization =
          `Bearer ${newToken}`;

        // Retry original request.
        // FormData and query parameters remain unchanged.
        return api(originalRequest);

      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// =====================================================
// 11. UNIVERSAL API METHODS
// =====================================================

// JSON request
api.postJSON = (url, data, config = {}) =>
  api.post(url, data, config);

api.putJSON = (url, data, config = {}) =>
  api.put(url, data, config);

api.patchJSON = (url, data, config = {}) =>
  api.patch(url, data, config);

// FormData request
api.postForm = (url, formData, config = {}) => {
  if (!isFormData(formData)) {
    return Promise.reject(
      new Error("Expected FormData.")
    );
  }

  return api.post(url, formData, config);
};

api.putForm = (url, formData, config = {}) => {
  if (!isFormData(formData)) {
    return Promise.reject(
      new Error("Expected FormData.")
    );
  }

  return api.put(url, formData, config);
};

// Query request
api.getQuery = (url, params = {}, config = {}) =>
  api.get(url, {
    ...config,
    params,
  });

// Route request
api.getRoute = (url, config = {}) =>
  api.get(url, config);

// Delete request
api.deleteRoute = (url, config = {}) =>
  api.delete(url, config);

// =====================================================
// 12. EXPORT
// =====================================================

export default api;
