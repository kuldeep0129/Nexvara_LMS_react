
import { Navigate, Outlet } from "react-router-dom";

export default function ProtectedRoute({ allowedRoles }) {
  const token = localStorage.getItem("token");
  const refreshToken = localStorage.getItem("refreshToken");

  let user = null;

  try {
    const userStr = localStorage.getItem("user");
    user = userStr ? JSON.parse(userStr) : null;
  } catch {
    user = null;
  }

  // Session missing.
  if (!token || !refreshToken || !user) {
    return <Navigate to="/" replace />;
  }

  // Refresh token expired.
  if (
    user.refreshTokenExpiresAt &&
    new Date(user.refreshTokenExpiresAt).getTime() <= Date.now()
  ) {
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");

    return <Navigate to="/" replace />;
  }

  // Role-based authorization.
  if (allowedRoles?.length > 0) {
    const roles = user.roles || [];

    const hasAccess = roles.some((role) =>
      allowedRoles.includes(role)
    );

    if (!hasAccess) {
      if (
        roles.includes("SuperAdmin") ||
        roles.includes("Admin")
      ) {
        return <Navigate to="/admin" replace />;
      }

      if (roles.includes("Trainer")) {
        return <Navigate to="/teacher" replace />;
      }

      return <Navigate to="/student" replace />;
    }
  }

  return <Outlet />;
}
