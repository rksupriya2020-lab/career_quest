
import { Link, useLocation } from "react-router-dom";

function Sidebar() {
  const location = useLocation();

  const menuItems = [
    { path: "/dashboard", label: "🏠 Dashboard" },
    { path: "/jobs", label: "💼 Job Opportunities" },
    { path: "/guidance", label: "🎯 Career Guidance" },
    { path: "/saved", label: "🔖 Saved Jobs" },
    { path: "/applications", label: "📄 My Applications" },
    { path: "/profile", label: "👤 My Profile" },
  ];

  return (
    <aside className="sidebar">
      <h3>My Workspace</h3>

      <ul>
        {menuItems.map((item) => (
          <li key={item.path}>
            <Link
              to={item.path}
              className={
                location.pathname === item.path ? "active" : ""
              }
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}

export default Sidebar;
