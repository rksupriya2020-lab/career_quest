
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../api/api";
import "./CompanyApplicants.css";

function CompanyApplicants() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Fetch applicants
  const fetchApplicants = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await api.get("/applications/company-applicants");

      setApplications(data.applications || []);
    } catch (err) {
      console.error("Applicants loading error:", err);
      setError(err.message || "Unable to load applicants.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplicants();
  }, [fetchApplicants]);

  // Logout
  const handleLogout = () => {
    const confirmed = window.confirm("Are you sure you want to log out?");

    if (!confirmed) return;

    localStorage.removeItem("token");
    localStorage.removeItem("student");
    localStorage.removeItem("role");
    localStorage.removeItem("companyName");

    navigate("/login", { replace: true });
  };

  // Update application status
  const handleStatusChange = async (applicationId, status) => {
    try {
      setUpdatingId(applicationId);
      setError("");
      setMessage("");

      await api.put(
        `/applications/update-status/${applicationId}`,
        { status }
      );

      setApplications((previous) =>
        previous.map((application) =>
          application._id === applicationId
            ? { ...application, status }
            : application
        )
      );

      setMessage("Application status updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update application status.");
    } finally {
      setUpdatingId(null);
    }
  };

  // Search and filter applicants
  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const student = application.student || {};
      const job = application.job || {};

      const skills = Array.isArray(student.skills)
        ? student.skills.join(" ")
        : "";

      const searchText = [
        student.name,
        student.email,
        student.college,
        student.degree,
        job.title,
        job.location,
        skills,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(
        search.trim().toLowerCase()
      );

      const matchesStatus =
        statusFilter === "All" ||
        application.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  const shortlistedCount = applications.filter(
    (application) => application.status === "Shortlisted"
  ).length;

  const selectedCount = applications.filter(
    (application) => application.status === "Selected"
  ).length;

  const rejectedCount = applications.filter(
    (application) => application.status === "Rejected"
  ).length;

  return (
    <div className="cq-applicants-page">
      <Navbar />

      <main className="cq-applicants-container">

        {/* PAGE HEADING */}
        <div className="cq-applicants-heading">
          <div>
            <p className="cq-applicants-eyebrow">COMPANY PORTAL</p>
            <h1>Job Applicants</h1>
            <p>Review applications and manage candidate progress.</p>
          </div>

          <div className="cq-applicants-count">
            <span>Total Applicants</span>
            <strong>{applications.length}</strong>
          </div>
        </div>

        {/* APPLICATION SUMMARY */}
        <div className="cq-applicants-summary">
          <div>
            <strong>{applications.length}</strong>
            <span>Total Applications</span>
          </div>

          <div>
            <strong>{shortlistedCount}</strong>
            <span>Shortlisted</span>
          </div>

          <div>
            <strong>{selectedCount}</strong>
            <span>Selected</span>
          </div>

          <div>
            <strong>{rejectedCount}</strong>
            <span>Rejected</span>
          </div>
        </div>

        {/* MESSAGES */}
        {message && (
          <div className="cq-applicants-success">
            {message}
          </div>
        )}

        {error && (
          <div className="cq-applicants-error">
            {error}
          </div>
        )}

        {/* SEARCH AND FILTER */}
        <div className="cq-applicants-toolbar">
          <input
            type="search"
            placeholder="Search by name, email, college, skills or job title..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search applicants"
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter applications by status"
          >
            <option value="All">All Applications</option>
            <option value="Applied">Applied</option>
            <option value="Under Review">Under Review</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Rejected">Rejected</option>
            <option value="Selected">Selected</option>
          </select>
        </div>

        {/* APPLICANTS */}
        {loading ? (
          <div className="cq-applicants-empty">
            Loading applicants...
          </div>
        ) : error && applications.length === 0 ? (
          <div className="cq-applicants-empty">
            <h3>Unable to load applicants</h3>
            <p>Please check your connection and try again.</p>

            <button
              type="button"
              onClick={fetchApplicants}
            >
              Retry
            </button>
          </div>
        ) : applications.length === 0 ? (
          <div className="cq-applicants-empty">
            <h3>No applications yet</h3>
            <p>
              Applicants will appear here when students apply for your jobs.
            </p>
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="cq-applicants-empty">
            <h3>No matching applicants</h3>
            <p>Try changing your search or application status filter.</p>
          </div>
        ) : (
          <div className="cq-applicants-list">
            {filteredApplications.map((application) => {
              const student = application.student || {};
              const job = application.job || {};

              const parsedDate = application.appliedDate
                ? new Date(application.appliedDate)
                : null;

              const appliedDate =
                parsedDate && !Number.isNaN(parsedDate.getTime())
                  ? parsedDate.toLocaleDateString("en-IN")
                  : "Not available";

              const skills = Array.isArray(student.skills)
                ? student.skills
                : [];

              return (
                <article
                  className="cq-applicant-card"
                  key={application._id}
                >

                  {/* STUDENT INFORMATION */}
                  <div className="cq-applicant-top">
                    <div>
                      <h2>{student.name || "Unknown Student"}</h2>
                      <p>{student.email || "No email available"}</p>
                    </div>

                    <span
                      className={`cq-applicant-status ${
                        (application.status || "Applied")
                          .toLowerCase()
                          .replace(/\s+/g, "-")
                      }`}
                    >
                      {application.status || "Applied"}
                    </span>
                  </div>

                  {/* APPLICATION DETAILS */}
                  <div className="cq-applicant-details">
                    <div>
                      <span>Applied for</span>
                      <strong>{job.title || "Job unavailable"}</strong>
                    </div>

                    <div>
                      <span>College</span>
                      <strong>{student.college || "Not provided"}</strong>
                    </div>

                    <div>
                      <span>Degree</span>
                      <strong>{student.degree || "Not provided"}</strong>
                    </div>

                    <div>
                      <span>Location</span>
                      <strong>{job.location || "Not specified"}</strong>
                    </div>
                  </div>

                  {/* SKILLS */}
                  <div className="cq-applicant-skills">
                    <span>Skills</span>

                    <div>
                      {skills.length > 0
                        ? skills.map((skill, index) => (
                            <span key={`${skill}-${index}`}>
                              {skill}
                            </span>
                          ))
                        : "No skills provided"}
                    </div>
                  </div>

                  {/* COVER LETTER */}
                  <div className="cq-applicant-cover">
                    <span>Cover Letter</span>
                    <p>
                      {application.coverLetter ||
                        "No cover letter submitted."}
                    </p>
                  </div>

                  {/* STATUS UPDATE */}
                  <div className="cq-applicant-footer">
                    <span>
                      Applied on: {appliedDate}
                    </span>

                    <label>
                      Update Status

                      <select
                        value={application.status || "Applied"}
                        disabled={
                          updatingId !== null &&
                          updatingId !== application._id
                        }
                        onChange={(event) =>
                          handleStatusChange(
                            application._id,
                            event.target.value
                          )
                        }
                      >
                        <option value="Applied">Applied</option>
                        <option value="Under Review">Under Review</option>
                        <option value="Shortlisted">Shortlisted</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Selected">Selected</option>
                      </select>
                    </label>
                  </div>

                  {updatingId === application._id && (
                    <p className="cq-applicant-updating">
                      Updating status...
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {/* BOTTOM ACTIONS */}
        <div className="cq-applicants-bottom">
          <button
            type="button"
            onClick={fetchApplicants}
            disabled={loading || updatingId !== null}
          >
            {loading ? "Refreshing..." : "Refresh Applicants"}
          </button>

          <button
            type="button"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>

      </main>
    </div>
  );
}

export default CompanyApplicants;
