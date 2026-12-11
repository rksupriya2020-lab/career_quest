
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import api from "../api/api";

function Applications() {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/applications/my-applications");
      setApplications(response.applications || []);
    } catch (err) {
      setError(err.message || "Unable to load applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const filteredApplications = applications.filter((application) => {
    const company = application.job?.company || "";
    const role = application.job?.title || "";
    const location = application.job?.location || "";

    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      company.toLowerCase().includes(searchText) ||
      role.toLowerCase().includes(searchText) ||
      location.toLowerCase().includes(searchText);

    const matchesFilter =
      filter === "All" || application.status === filter;

    return matchesSearch && matchesFilter;
  });

  const getStatusClass = (status) =>
    (status || "Applied").toLowerCase().replace(/\s+/g, "-");

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const countStatus = (status) =>
    applications.filter((item) => item.status === status).length;

  const getNextStep = (status) => {
    switch (status) {
      case "Under Review":
        return "Await company feedback";
      case "Shortlisted":
        return "Prepare for interview";
      case "Selected":
        return "Selection completed";
      case "Rejected":
        return "Explore other opportunities";
      default:
        return "Awaiting response";
    }
  };

  return (
    <div className="app-container">
      <Navbar />

      <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-content professional-applications-page">

          {/* Page Header */}
          <section className="professional-page-header">
            <div>
              <span className="professional-eyebrow">
                CAREER MANAGEMENT
              </span>

              <h1>My Applications</h1>

              <p className="professional-header-label">
                Track your submitted applications and monitor your recruitment progress.
              </p>
            </div>

            <div className="applications-header-reference">
              <span>APPLICATIONS</span>
              <strong>
                {loading
                  ? "..."
                  : applications.length.toString().padStart(2, "0")}
              </strong>
            </div>
          </section>

          {/* Statistics */}
          <section className="professional-application-stats">

            <div className="professional-application-stat">
              <span className="application-stat-label">
                TOTAL APPLICATIONS
              </span>
              <h2>{loading ? "..." : applications.length}</h2>
              <p>All submitted applications</p>
            </div>

            <div className="professional-application-stat">
              <span className="application-stat-label">
                UNDER REVIEW
              </span>
              <h2>
                {loading ? "..." : countStatus("Under Review")}
              </h2>
              <p>Currently being reviewed</p>
            </div>

            <div className="professional-application-stat">
              <span className="application-stat-label">
                SHORTLISTED
              </span>
              <h2>
                {loading ? "..." : countStatus("Shortlisted")}
              </h2>
              <p>Moved to the next stage</p>
            </div>

            <div className="professional-application-stat">
              <span className="application-stat-label">
                SELECTED
              </span>
              <h2>
                {loading ? "..." : countStatus("Selected")}
              </h2>
              <p>Successfully selected</p>
            </div>

          </section>

          {/* Application History */}
          <section className="professional-applications-panel">

            <div className="professional-section-heading">
              <div>
                <span className="professional-eyebrow">
                  TRACKING CENTRE
                </span>

                <h2>Application History</h2>

                <p>
                  Review the status and details of your job applications.
                </p>
              </div>

              <span className="professional-count">
                {filteredApplications.length} Records
              </span>
            </div>

            {/* Search and Filter */}
            <div className="professional-application-controls">

              <div className="professional-application-search">
                <span>⌕</span>

                <input
                  type="text"
                  placeholder="Search by company, job role or location..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="professional-application-filter"
              >
                <option value="All">All Status</option>
                <option value="Applied">Applied</option>
                <option value="Under Review">Under Review</option>
                <option value="Shortlisted">Shortlisted</option>
                <option value="Rejected">Rejected</option>
                <option value="Selected">Selected</option>
              </select>

            </div>

            {error && (
              <div className="professional-application-error">
                <p>{error}</p>

                <button
                  type="button"
                  onClick={fetchApplications}
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Application Records */}
            <div className="professional-application-list">

              {loading ? (
                <div className="professional-application-empty">
                  Loading applications...
                </div>
              ) : error ? null : filteredApplications.length > 0 ? (

                filteredApplications.map((application, index) => (
                  <article
                    className="professional-application-record"
                    key={application._id}
                  >

                    <div className="professional-application-index">
                      {(index + 1).toString().padStart(2, "0")}
                    </div>

                    <div className="professional-application-company">
                      <div className="professional-company-initial">
                        {application.job?.company?.charAt(0)?.toUpperCase() || "C"}
                      </div>

                      <div>
                        <h3>
                          {application.job?.title || "Job unavailable"}
                        </h3>

                        <p>{application.job?.company || "N/A"}</p>

                        <span>
                          {application.job?.location || "Location unavailable"}
                        </span>
                      </div>
                    </div>

                    <div className="professional-application-date">
                      <span>APPLIED ON</span>
                      <strong>
                        {formatDate(application.appliedDate)}
                      </strong>
                    </div>

                    <div className="professional-application-status">
                      <span>APPLICATION STATUS</span>

                      <strong
                        className={`professional-status-badge ${getStatusClass(application.status)}`}
                      >
                        {application.status || "Applied"}
                      </strong>
                    </div>

                    <div className="professional-application-next">
                      <span>NEXT STEP</span>
                      <strong>
                        {getNextStep(application.status)}
                      </strong>
                    </div>

                  </article>
                ))

              ) : (

                <div className="professional-application-empty">
                  <div className="professional-empty-symbol">—</div>

                  <h3>
                    {search || filter !== "All"
                      ? "No matching applications"
                      : "No applications yet"}
                  </h3>

                  <p>
                    {search || filter !== "All"
                      ? "There are no applications matching your current search or filter."
                      : "Your submitted job applications will appear here. Explore opportunities and apply for roles that match your skills."}
                  </p>

                  <Link to="/jobs">
                    Explore Job Opportunities
                  </Link>
                </div>

              )}

            </div>

          </section>

          {/* Information Panel */}
          <section className="professional-application-tip">
            <div className="professional-tip-marker">i</div>

            <div>
              <h3>Stay Prepared</h3>

              <p>
                Regularly monitor your application progress. Keep your resume,
                technical skills, and interview preparation up to date.
              </p>
            </div>
          </section>

        </main>
      </div>
    </div>
  );
}

export default Applications;
