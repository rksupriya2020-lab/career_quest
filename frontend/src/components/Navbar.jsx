
import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  const role = localStorage.getItem("role");

  let student = {};

  try {
    student = JSON.parse(localStorage.getItem("student") || "{}");
  } catch {
    student = {};
  }

  const displayName =
    role === "company"
      ? localStorage.getItem("companyName") ||
        student.companyName ||
        student.name ||
        "Company"
      : role === "admin"
      ? student.name || "Admin"
      : student.name || "User";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("student");
    localStorage.removeItem("role");
    localStorage.removeItem("companyName");

    if (role === "admin") {
      navigate("/admin/login");
    } else {
      navigate("/login");
    }
  };

  const getHomeLink = () => {
    if (role === "company") return "/company/dashboard";
    if (role === "admin") return "/admin/dashboard";
    return "/dashboard";
  };

  return (
    <nav className="navbar">
      <div className="logo">
        <Link to={getHomeLink()}>CareerQuest</Link>
      </div>

      <div className="nav-links">
        {role === "student" && (
          <>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/jobs">Jobs</Link>
            <Link to="/guidance">Career Guidance</Link>
            <Link to="/saved">Saved Jobs</Link>
            <Link to="/applications">My Applications</Link>
            <Link to="/profile">Profile</Link>
          </>
        )}

        {role === "company" && (
          <>
            <Link to="/company/dashboard">Dashboard</Link>
            <Link to="/company/jobs">Manage Jobs</Link>
            <Link to="/company/applicants">Applicants</Link>
          </>
        )}

        {role === "admin" && (
          <Link to="/admin/dashboard">Admin Dashboard</Link>
        )}
      </div>

      <div className="nav-profile">
        <span>Welcome, {displayName}</span>

        <div className="profile-icon">
          {displayName.charAt(0).toUpperCase()}
        </div>

        <button
          onClick={handleLogout}
          className="logout-button"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
