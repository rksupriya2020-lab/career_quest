
import { Navigate, Outlet, useLocation } from "react-router-dom";

function ProtectedRoute({ allowedRoles = [] }) {
  const location = useLocation();

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // Redirect unauthenticated users
  if (!token) {
    const loginPath = allowedRoles.includes("admin")
      ? "/admin/login"
      : "/login";

    return (
      <Navigate
        to={loginPath}
        state={{ from: location }}
        replace
      />
    );
  }

  // Check whether the user's role is allowed
  if (!allowedRoles.includes(role)) {
    if (role === "company") {
      return <Navigate to="/company/dashboard" replace />;
    }

    if (role === "admin") {
      return <Navigate to="/admin/dashboard" replace />;
    }

    if (role === "student") {
      return <Navigate to="/dashboard" replace />;
    }

    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
