
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/api";
import "./CompanyDashboard.css";

function CompanyDashboard() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [jobsError, setJobsError] = useState("");

  const [recruitmentStats, setRecruitmentStats] = useState({
    totalApplicants: 0,
    shortlisted: 0,
    selected: 0,
    rejected: 0,
  });

  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  let student = {};

  try {
    student = JSON.parse(localStorage.getItem("student") || "{}");
  } catch {
    student = {};
  }

  const companyName =
    localStorage.getItem("companyName") ||
    student.companyName ||
    student.name ||
    "Company";

  const companyInitial = companyName.charAt(0).toUpperCase();

  const handleLogout = () => {
    if (!window.confirm("Are you sure you want to log out?")) return;

    localStorage.removeItem("token");
    localStorage.removeItem("student");
    localStorage.removeItem("role");
    localStorage.removeItem("companyName");

    navigate("/login", { replace: true });
  };

  // Load company jobs
  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      setJobsError("");

      const response = await api.get("/jobs/company/my-jobs");

      setJobs(Array.isArray(response.jobs) ? response.jobs : []);
    } catch (error) {
      console.error("Unable to load company jobs:", error);
      setJobsError(error.message || "Unable to load job vacancies.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load recruitment statistics
  const fetchRecruitmentStats = useCallback(async () => {
    try {
      setStatsLoading(true);
      setStatsError("");

      const response = await api.get(
        "/applications/company-statistics"
      );

      const statistics = response.statistics || {};

      setRecruitmentStats({
        totalApplicants: statistics.totalApplicants || 0,
        shortlisted: statistics.shortlisted || 0,
        selected: statistics.selected || 0,
        rejected: statistics.rejected || 0,
      });
    } catch (error) {
      console.error("Unable to load recruitment statistics:", error);
      setStatsError(
        error.message || "Unable to load recruitment statistics."
      );
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
    fetchRecruitmentStats();
  }, [fetchJobs, fetchRecruitmentStats]);

  const activeJobs = jobs.filter((job) => job.isActive).length;
  const closedJobs = jobs.length - activeJobs;

  return (
    <div className="cq-company-layout">

      {/* SIDEBAR */}
      <aside className="cq-company-sidebar">
        <div className="cq-company-brand">
          <div className="cq-brand-icon">C</div>

          <div>
            <h2>CareerQuest</h2>
            <span>COMPANY PORTAL</span>
          </div>
        </div>

        <div className="cq-sidebar-label">WORKSPACE</div>

        <nav className="cq-company-nav">
          <Link to="/company/dashboard" className="cq-nav-link active">
            <span>▦</span>
            Dashboard
          </Link>

          <Link to="/company/jobs" className="cq-nav-link">
            <span>▤</span>
            Manage Jobs
          </Link>

          <Link to="/company/applicants" className="cq-nav-link">
            <span>♙</span>
            Applicants
          </Link>
        </nav>

        <div className="cq-sidebar-bottom">
          <div className="cq-sidebar-company">
            <div className="cq-company-avatar">{companyInitial}</div>

            <div>
              <strong>{companyName}</strong>
              <span>Company Account</span>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="cq-company-main">

        {/* TOP HEADER */}
        <header className="cq-company-topbar">
          <div>
            <span className="cq-topbar-label">COMPANY WORKSPACE</span>
            <h2>Dashboard</h2>
          </div>

          <div className="cq-topbar-profile">
            <div className="cq-topbar-avatar">{companyInitial}</div>

            <div>
              <strong>{companyName}</strong>
              <span>Recruitment Manager</span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="logout-button"
            >
              Logout
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="cq-company-content">

          <section className="cq-company-welcome">
            <div>
              <span className="cq-welcome-label">OVERVIEW</span>

              <h1>Welcome back, {companyName}</h1>

              <p>
                Manage your job openings and keep track of your
                recruitment activities from one place.
              </p>
            </div>

            <Link to="/company/jobs" className="cq-add-job-button">
              <span>+</span> Post a New Job
            </Link>
          </section>

          {/* JOB STATISTICS */}
          <section className="cq-company-stats">

            <div className="cq-company-stat-card">
              <div className="cq-stat-top">
                <span>Total Jobs Posted</span>
                <div className="cq-stat-icon blue">▤</div>
              </div>

              <h2>{loading ? "—" : jobs.length}</h2>
              <p>All vacancies created</p>
            </div>

            <div className="cq-company-stat-card">
              <div className="cq-stat-top">
                <span>Active Vacancies</span>
                <div className="cq-stat-icon green">✓</div>
              </div>

              <h2>{loading ? "—" : activeJobs}</h2>
              <p>Currently accepting applications</p>
            </div>

            <div className="cq-company-stat-card">
              <div className="cq-stat-top">
                <span>Closed Vacancies</span>
                <div className="cq-stat-icon orange">◷</div>
              </div>

              <h2>{loading ? "—" : closedJobs}</h2>
              <p>Inactive job openings</p>
            </div>

          </section>

          {/* RECRUITMENT STATISTICS */}
          <section className="cq-company-jobs-panel cq-recruitment-panel">

            <div className="cq-jobs-panel-header">
              <div>
                <h2>Recruitment Overview</h2>
                <p>Track candidates and monitor your hiring progress.</p>
              </div>

              <Link
                to="/company/applicants"
                className="cq-view-all-link"
              >
                View Applicants →
              </Link>
            </div>

            {statsError && (
              <div className="cq-company-message">
                <p>{statsError}</p>

                <button
                  type="button"
                  onClick={fetchRecruitmentStats}
                  disabled={statsLoading}
                >
                  {statsLoading ? "Loading..." : "Retry Statistics"}
                </button>
              </div>
            )}

            <div className="cq-company-stats">

              <div className="cq-company-stat-card">
                <div className="cq-stat-top">
                  <span>Total Applicants</span>
                  <div className="cq-stat-icon blue">♙</div>
                </div>

                <h2>
                  {statsLoading ? "—" : recruitmentStats.totalApplicants}
                </h2>

                <p>Applications received</p>
              </div>

              <div className="cq-company-stat-card">
                <div className="cq-stat-top">
                  <span>Shortlisted</span>
                  <div className="cq-stat-icon green">✓</div>
                </div>

                <h2>
                  {statsLoading ? "—" : recruitmentStats.shortlisted}
                </h2>

                <p>Promising candidates</p>
              </div>

              <div className="cq-company-stat-card">
                <div className="cq-stat-top">
                  <span>Selected</span>
                  <div className="cq-stat-icon green">★</div>
                </div>

                <h2>
                  {statsLoading ? "—" : recruitmentStats.selected}
                </h2>

                <p>Successfully selected</p>
              </div>

              <div className="cq-company-stat-card">
                <div className="cq-stat-top">
                  <span>Rejected</span>
                  <div className="cq-stat-icon orange">×</div>
                </div>

                <h2>
                  {statsLoading ? "—" : recruitmentStats.rejected}
                </h2>

                <p>Applications declined</p>
              </div>

            </div>
          </section>

          {/* JOB TABLE */}
          <section className="cq-company-jobs-panel">

            <div className="cq-jobs-panel-header">
              <div>
                <h2>Job Vacancies</h2>
                <p>Review and manage your published opportunities.</p>
              </div>

              <Link to="/company/jobs" className="cq-view-all-link">
                Manage all jobs →
              </Link>
            </div>

            {loading ? (
              <div className="cq-company-message">
                Loading your job vacancies...
              </div>
            ) : jobsError ? (
              <div className="cq-company-message">
                <p>{jobsError}</p>

                <button
                  type="button"
                  onClick={fetchJobs}
                  disabled={loading}
                >
                  Retry Loading Jobs
                </button>
              </div>
            ) : jobs.length === 0 ? (
              <div className="cq-company-empty">
                <div className="cq-empty-icon">▤</div>

                <h3>No job vacancies yet</h3>

                <p>
                  You haven't published any vacancies.
                  Create your first job opening to get started.
                </p>

                <Link to="/company/jobs" className="cq-add-job-button">
                  Post Your First Job
                </Link>
              </div>
            ) : (
              <div className="cq-company-table-wrapper">
                <table className="cq-company-table">
                  <thead>
                    <tr>
                      <th>JOB TITLE</th>
                      <th>LOCATION</th>
                      <th>JOB TYPE</th>
                      <th>SALARY</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {jobs.map((job) => (
                      <tr key={job._id}>
                        <td>
                          <strong>{job.title}</strong>

                          <span className="cq-job-company">
                            {job.company}
                          </span>
                        </td>

                        <td>{job.location || "Not specified"}</td>
                        <td>{job.jobType || "Not specified"}</td>
                        <td>{job.salary || "Not disclosed"}</td>

                        <td>
                          <span
                            className={
                              job.isActive
                                ? "cq-job-status active"
                                : "cq-job-status closed"
                            }
                          >
                            {job.isActive ? "Active" : "Closed"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

          </section>

          <footer className="cq-company-footer">
            CareerQuest Company Portal <span>·</span> Recruitment Workspace
          </footer>

        </div>
      </main>
    </div>
  );
}

export default CompanyDashboard;
