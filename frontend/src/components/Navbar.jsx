
import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  const student = JSON.parse(localStorage.getItem("student") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("student");
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="logo">
        <Link to="/dashboard">CareerQuest</Link>
      </div>

      <div className="nav-links">
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/jobs">Jobs</Link>
        <Link to="/guidance">Career Guidance</Link>
      </div>

      <div className="nav-profile">
        <span>Welcome, {student.name || "Student"}</span>

        <div className="profile-icon">
          {student.name
            ? student.name.charAt(0).toUpperCase()
            : "S"}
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
