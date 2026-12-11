
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Jobs from "./pages/Jobs";
import Guidance from "./pages/Guidance";
import SavedJobs from "./pages/SavedJobs";
import Applications from "./pages/Applications";
import Profile from "./pages/Profile";

import Login from "./pages/Login";
import Register from "./pages/Register";

import CompanyDashboard from "./pages/CompanyDashboard";
import CompanyJobs from "./pages/CompanyJobs";
import CompanyApplicants from "./pages/CompanyApplicants";

import AdminDashboard from "./pages/AdminDashboard";

import ProtectedRoute from "./utils/ProtectedRoute";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* PUBLIC ROUTES */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/admin/login"
          element={<Login adminOnly={true} />}
        />
        <Route path="/register" element={<Register />} />

        {/* STUDENT ROUTES */}
        <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/guidance" element={<Guidance />} />
          <Route path="/saved" element={<SavedJobs />} />
          <Route path="/applications" element={<Applications />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        {/* COMPANY ROUTES */}
        <Route element={<ProtectedRoute allowedRoles={["company"]} />}>
          <Route
            path="/company/dashboard"
            element={<CompanyDashboard />}
          />
          <Route
            path="/company/jobs"
            element={<CompanyJobs />}
          />
          <Route
            path="/company/applicants"
            element={<CompanyApplicants />}
          />
        </Route>

        {/* ADMIN ROUTES */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route
            path="/admin/dashboard"
            element={<AdminDashboard />}
          />
        </Route>

        {/* UNKNOWN ROUTES */}
        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
