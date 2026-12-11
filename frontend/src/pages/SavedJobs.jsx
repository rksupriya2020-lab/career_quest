
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import api from "../api/api";

function SavedJobs() {
  const [search, setSearch] = useState("");
  const [savedJobs, setSavedJobs] = useState([]);
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [processingJob, setProcessingJob] = useState("");

  const fetchSavedJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const [savedResponse, applicationsResponse] =
        await Promise.all([
          api.get("/saved-jobs"),
          api.get("/applications/my-applications"),
        ]);

      setSavedJobs(savedResponse.savedJobs || []);

      const applicationIds = (
        applicationsResponse.applications || []
      ).map((application) =>
        String(application.job?._id || application.job)
      );

      setAppliedJobs(applicationIds);
    } catch (err) {
      setError(err.message || "Unable to load saved jobs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  const removeJob = async (jobId) => {
    if (processingJob) return;

    try {
      setProcessingJob(String(jobId));

      await api.delete(`/saved-jobs/${jobId}`);

      setSavedJobs((previousJobs) =>
        previousJobs.filter(
          (item) =>
            String(item.job?._id || item.job) !== String(jobId)
        )
      );

      setMessage("Job removed from your saved list.");
    } catch (err) {
      setMessage(err.message || "Unable to remove job.");
    } finally {
      setProcessingJob("");
    }
  };

  const applyForJob = async (jobId) => {
    if (
      processingJob ||
      appliedJobs.includes(String(jobId))
    ) {
      return;
    }

    try {
      setProcessingJob(String(jobId));

      await api.post("/applications", {
        jobId,
        coverLetter: "",
      });

      setAppliedJobs((previous) => [
        ...previous,
        String(jobId),
      ]);

      setMessage("Application submitted successfully!");
    } catch (err) {
      setMessage(err.message || "Unable to submit application.");
    } finally {
      setProcessingJob("");
    }
  };

  const filteredJobs = savedJobs.filter((item) => {
    const job = item.job;

    if (!job) return false;

    const searchableText = [
      job.title,
      job.company,
      job.location,
      job.experience,
      ...(job.skills || []),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchableText.includes(search.toLowerCase().trim());
  });

  const internships = savedJobs.filter(
    (item) => item.job?.jobType === "Internship"
  ).length;

  const fullTimeJobs = savedJobs.filter(
    (item) => item.job?.jobType === "Full-time"
  ).length;

  return (
    <div className="app-container">
      <Navbar />

      <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-content professional-saved-page">

          {/* Page Header */}
          <section className="professional-page-header">
            <div>
              <span className="professional-eyebrow">
                YOUR CAREER COLLECTION
              </span>

              <h1>Saved Jobs</h1>

              <p>
                Manage your shortlisted opportunities and keep track
                of the roles you plan to apply for.
              </p>
            </div>

            <div className="professional-header-label">
              <span>CAREERQUEST</span>
              <strong>Saved Opportunities</strong>
            </div>
          </section>

          {/* Overview */}
          <section className="professional-saved-stats">
            <div className="professional-saved-stat">
              <div className="professional-stat-top">
                <span>Total Bookmarks</span>
                <span className="professional-stat-symbol">01</span>
              </div>
              <h2>{savedJobs.length}</h2>
              <p>Saved opportunities</p>
            </div>

            <div className="professional-saved-stat">
              <div className="professional-stat-top">
                <span>Internships</span>
                <span className="professional-stat-symbol">02</span>
              </div>
              <h2>{internships}</h2>
              <p>Internship opportunities</p>
            </div>

            <div className="professional-saved-stat">
              <div className="professional-stat-top">
                <span>Full-time Roles</span>
                <span className="professional-stat-symbol">03</span>
              </div>
              <h2>{fullTimeJobs}</h2>
              <p>Permanent opportunities</p>
            </div>
          </section>

          {/* Saved Opportunities */}
          <section className="professional-saved-section">
            <div className="professional-section-heading">
              <div>
                <span className="professional-eyebrow">
                  BOOKMARKED POSITIONS
                </span>
                <h2>Your Saved Opportunities</h2>
                <p>
                  Review your selected jobs and take the next step
                  in your career journey.
                </p>
              </div>

              <span className="professional-count">
                {filteredJobs.length} RESULTS
              </span>
            </div>

            {/* Search */}
            <div className="professional-saved-search">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search by job title, company, location or skill..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {/* Messages */}
            {message && (
              <div className="professional-saved-message">
                {message}
              </div>
            )}

            {error && (
              <div className="professional-saved-error">
                {error}
              </div>
            )}

            {/* Job List */}
            {loading ? (
              <div className="professional-saved-empty">
                Loading your saved opportunities...
              </div>
            ) : error ? (
              <div className="professional-saved-empty">
                <h3>Unable to load saved jobs</h3>
                <p>{error}</p>
                <button
                  type="button"
                  className="professional-apply-button"
                  onClick={fetchSavedJobs}
                >
                  Try Again
                </button>
              </div>
            ) : filteredJobs.length > 0 ? (
              <div className="professional-saved-list">
                {filteredJobs.map((item, index) => {
                  const job = item.job;
                  const jobId = String(job._id);
                  const isApplied = appliedJobs.includes(jobId);
                  const isProcessing = processingJob === jobId;

                  return (
                    <article
                      className="professional-saved-card"
                      key={item._id}
                    >
                      <div className="professional-saved-card-main">
                        <div className="professional-saved-company">
                          {job.company?.charAt(0) || "C"}
                        </div>

                        <div className="professional-saved-details">
                          <div className="professional-saved-title-row">
                            <h3>{job.title}</h3>
                            <span className="professional-saved-type">
                              {job.jobType || "Opportunity"}
                            </span>
                          </div>

                          <p className="professional-saved-company-name">
                            {job.company}
                          </p>

                          <div className="professional-saved-meta">
                            <span>
                              ⌖ {job.location || "Location not specified"}
                            </span>
                            <span>
                              {job.salary || "Salary not specified"}
                            </span>
                          </div>
                        </div>

                        <span className="professional-saved-index">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <div className="professional-saved-bottom">
                        <div className="professional-saved-skills">
                          {(job.skills || []).map((skill) => (
                            <span key={skill}>{skill}</span>
                          ))}
                        </div>

                        <div className="professional-saved-date">
                          Saved{" "}
                          {item.createdAt
                            ? new Date(item.createdAt).toLocaleDateString(
                                "en-IN"
                              )
                            : "Recently"}
                        </div>
                      </div>

                      <div className="professional-saved-actions">
                        <button
                          type="button"
                          className="professional-remove-button"
                          disabled={Boolean(processingJob)}
                          onClick={() => removeJob(jobId)}
                        >
                          {isProcessing
                            ? "Please wait..."
                            : "Remove Bookmark"}
                        </button>

                        <button
                          type="button"
                          className="professional-apply-button"
                          disabled={isApplied || Boolean(processingJob)}
                          onClick={() => applyForJob(jobId)}
                        >
                          {isProcessing
                            ? "Please wait..."
                            : isApplied
                              ? "✓ Applied"
                              : "Apply Now →"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="professional-saved-empty">
                <div className="professional-empty-symbol">
                  BOOKMARKS
                </div>

                <h3>
                  {search
                    ? "No matching opportunities"
                    : "No saved jobs yet"}
                </h3>

                <p>
                  {search
                    ? "Try another search term to find your saved opportunities."
                    : "Your bookmarked jobs will appear here. Explore available opportunities and save the ones that match your career goals."}
                </p>

                <Link to="/jobs">
                  Explore Job Opportunities →
                </Link>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

export default SavedJobs;
