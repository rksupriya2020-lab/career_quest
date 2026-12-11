
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import SystemBanner from "../components/SystemBanner";
import api from "../api/api";

function Dashboard() {
  const [stats, setStats] = useState({
    totalJobs: 0,
    totalApplications: 0,
    shortlistedApplications: 0,
  });

  const [jobs, setJobs] = useState([]);
  const [activities, setActivities] = useState([]);
  const [savedCount, setSavedCount] = useState(0);
  const [studentName, setStudentName] = useState("Student");
  const [profileStrength, setProfileStrength] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const results = await Promise.allSettled([
          api.get("/dashboard/stats"),
          api.get("/jobs"),
          api.get("/applications/my-applications"),
          api.get("/saved-jobs"),
          api.get("/students/profile"),
        ]);

        const [
          statsResult,
          jobsResult,
          applicationsResult,
          savedResult,
          profileResult,
        ] = results;

        if (statsResult.status === "fulfilled") {
          const data =
            statsResult.value.stats || statsResult.value;
          setStats(data);
        }

        if (jobsResult.status === "fulfilled") {
          setJobs(jobsResult.value.jobs || []);
        }

        if (applicationsResult.status === "fulfilled") {
          setActivities(
            applicationsResult.value.applications || []
          );
        }

        if (savedResult.status === "fulfilled") {
          const savedJobs =
            savedResult.value.savedJobs || [];
          setSavedCount(savedJobs.length);
        }

        if (profileResult.status === "fulfilled") {
          const student =
            profileResult.value.student || profileResult.value;

          setStudentName(student.name || "Student");

          const completedFields = [
            student.name,
            student.email,
            student.phone,
            student.college,
            student.degree,
            student.graduationYear,
            student.skills?.length > 0,
          ];

          const completedCount =
            completedFields.filter(Boolean).length;

          setProfileStrength(
            Math.round(
              (completedCount / completedFields.length) * 100
            )
          );
        }

        if (
          statsResult.status === "rejected" ||
          applicationsResult.status === "rejected"
        ) {
          setError(
            "Some dashboard information could not be loaded."
          );
        }
      } catch (err) {
        setError(err.message || "Unable to load dashboard.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (status) =>
    (status || "Applied").toLowerCase().replace(/\s+/g, "-");

  // Dynamic greeting and current date
  const currentHour = new Date().getHours();

  const greeting =
    currentHour < 12
      ? "Good morning"
      : currentHour < 17
      ? "Good afternoon"
      : "Good evening";

  const todayDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).toUpperCase();

  return (
    <div className="app-container">
      <Navbar />

      <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-content professional-dashboard">

          <SystemBanner />

          {/* Welcome Header */}
          <section className="professional-dashboard-header">
            <div>
              <span className="professional-dashboard-date">
                {todayDate}
              </span>

              <h1>
                {greeting}, {studentName}.
              </h1>

              <p>
                Here's your career progress overview for today.
                Stay focused on your goals and keep moving forward.
              </p>
            </div>
          </section>

          {error && (
            <div className="professional-dashboard-error">
              {error}
            </div>
          )}

          
{/* Statistics */}
<section className="professional-dashboard-stats">

  <div className="professional-dashboard-stat">
    <div className="dashboard-stat-top">
      <span className="dashboard-stat-label">
        AVAILABLE JOBS
      </span>
      <span className="dashboard-stat-index">01</span>
    </div>
    <h2>{loading ? "..." : stats.totalJobs ?? 0}</h2>
    <p>Current opportunities</p>
  </div>

  <div className="professional-dashboard-stat">
    <div className="dashboard-stat-top">
      <span className="dashboard-stat-label">
        APPLICATIONS
      </span>
      <span className="dashboard-stat-index">02</span>
    </div>
    <h2>
      {loading ? "..." : stats.totalApplications ?? 0}
    </h2>
    <p>Applications submitted</p>
  </div>

  <div className="professional-dashboard-stat">
    <div className="dashboard-stat-top">
      <span className="dashboard-stat-label">
        SHORTLISTED
      </span>
      <span className="dashboard-stat-index">03</span>
    </div>
    <h2>
      {loading ? "..." : stats.shortlistedApplications ?? 0}
    </h2>
    <p>Selected for next stage</p>
  </div>

  <div className="professional-dashboard-stat">
    <div className="dashboard-stat-top">
      <span className="dashboard-stat-label">
        SAVED JOBS
      </span>
      <span className="dashboard-stat-index">04</span>
    </div>
    <h2>{loading ? "..." : savedCount}</h2>
    <p>Saved opportunities</p>
  </div>

</section>


          {/* Jobs and Profile */}
          <section className="professional-dashboard-main-grid">

            <div className="professional-dashboard-panel">
              <div className="professional-dashboard-panel-heading">
                <div>
                  <span className="professional-eyebrow">
                    OPPORTUNITIES
                  </span>
                  <h2>Recommended Jobs</h2>
                  <p>Explore available career opportunities.</p>
                </div>

                <Link to="/jobs">View All Jobs</Link>
              </div>

              <div className="professional-recommended-jobs">
                {loading ? (
                  <p className="professional-dashboard-empty">
                    Loading jobs...
                  </p>
                ) : jobs.length === 0 ? (
                  <p className="professional-dashboard-empty">
                    No active jobs available right now.
                  </p>
                ) : (
                  jobs.slice(0, 3).map((job, index) => (
                    <article
                      className="professional-recommended-job"
                      key={job._id}
                    >
                      <span className="professional-job-index">
                        0{index + 1}
                      </span>

                      <div className="professional-job-initial">
                        {job.company?.charAt(0)?.toUpperCase() || "C"}
                      </div>

                      <div className="professional-job-details">
                        <h3>{job.title}</h3>
                        <p>{job.company}</p>
                        <span>
                          {job.location || "Location not specified"}
                          {" · "}
                          {job.jobType || "Job type not specified"}
                        </span>
                      </div>

                      <div className="professional-job-action">
                        <strong>
                          {job.salary || "Salary not specified"}
                        </strong>
                        <Link to="/jobs">Explore</Link>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </div>

            {/* Profile Strength */}
            <div className="professional-dashboard-panel professional-dashboard-profile">
              <div className="professional-dashboard-panel-heading">
                <div>
                  <span className="professional-eyebrow">
                    PROFILE COMPLETION
                  </span>
                  <h2>Profile Strength</h2>
                  <p>Improve your professional presence.</p>
                </div>
              </div>

              <div className="professional-dashboard-progress">
                <div className="professional-dashboard-progress-circle">
                  <span>
                    {loading ? "..." : `${profileStrength}%`}
                  </span>
                </div>
              </div>

              <h3>
                {profileStrength >= 80
                  ? "Excellent Progress"
                  : profileStrength >= 50
                  ? "Good Progress"
                  : "Keep Improving"}
              </h3>

              <p className="professional-dashboard-profile-message">
                Your profile is {profileStrength}% complete.
                Add your missing details and skills to strengthen
                your professional profile.
              </p>

              <div className="professional-dashboard-progress-track">
                <div
                  style={{ width: `${profileStrength}%` }}
                ></div>
              </div>

              <Link
                to="/profile"
                className="professional-dashboard-profile-button"
              >
                Complete Profile
              </Link>
            </div>

          </section>

          {/* Recent Applications */}
          <section className="professional-dashboard-panel professional-dashboard-activity">

            <div className="professional-dashboard-panel-heading">
              <div>
                <span className="professional-eyebrow">
                  APPLICATION TRACKING
                </span>
                <h2>Recent Applications</h2>
                <p>Monitor the progress of your job applications.</p>
              </div>

              <Link to="/applications">View All Applications</Link>
            </div>

            <div className="professional-dashboard-table-wrapper">
              <table className="professional-dashboard-table">
                <thead>
                  <tr>
                    <th>COMPANY</th>
                    <th>JOB POSITION</th>
                    <th>APPLIED DATE</th>
                    <th>STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="4">Loading applications...</td>
                    </tr>
                  ) : activities.length === 0 ? (
                    <tr>
                      <td colSpan="4">
                        No applications submitted yet.
                      </td>
                    </tr>
                  ) : (
                    activities.slice(0, 5).map((item) => (
                      <tr key={item._id}>
                        <td>{item.job?.company || "N/A"}</td>
                        <td>{item.job?.title || "N/A"}</td>
                        <td>{formatDate(item.appliedDate)}</td>
                        <td>
                          <span
                            className={`professional-dashboard-status ${getStatusClass(
                              item.status
                            )}`}
                          >
                            {item.status || "Applied"}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Career Development */}
          <section className="professional-dashboard-panel professional-dashboard-career">

            <div className="professional-dashboard-panel-heading">
              <div>
                <span className="professional-eyebrow">
                  CONTINUOUS LEARNING
                </span>
                <h2>Career Development</h2>
                <p>Take the next step towards your career goals.</p>
              </div>
            </div>

            <div className="professional-career-grid">

              <Link
                to="/guidance"
                className="professional-career-item"
              >
                <span className="professional-career-number">01</span>
                <div>
                  <h3>Career Guidance</h3>
                  <p>
                    Discover career paths that match your interests
                    and strengths.
                  </p>
                  <span>Explore Guidance →</span>
                </div>
              </Link>

              <Link
                to="/guidance"
                className="professional-career-item"
              >
                <span className="professional-career-number">02</span>
                <div>
                  <h3>Skill Development</h3>
                  <p>
                    Identify the skills needed for your target role
                    and follow a learning roadmap.
                  </p>
                  <span>View Learning Roadmap →</span>
                </div>
              </Link>

            </div>
          </section>

        </main>
      </div>
    </div>
  );
}

export default Dashboard;
