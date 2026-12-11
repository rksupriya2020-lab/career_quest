
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import api from "../api/api";

function Jobs() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [experienceFilter, setExperienceFilter] = useState("All");

  const [jobs, setJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [appliedJobs, setAppliedJobs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [processingJob, setProcessingJob] = useState("");

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        setError("");

        const [jobsResponse, savedResponse, applicationsResponse] =
          await Promise.all([
            api.get("/jobs"),
            api.get("/saved-jobs"),
            api.get("/applications/my-applications"),
          ]);

        setJobs(jobsResponse.jobs || []);
        setSavedJobs(savedResponse.savedJobs || []);

        const applicationIds = (applicationsResponse.applications || [])
          .map((application) =>
            String(application.job?._id || application.job)
          );

        setAppliedJobs(applicationIds);
      } catch (err) {
        setError(err.message || "Unable to load jobs.");
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const showMessage = (text) => {
    setMessage(text);
    setTimeout(() => setMessage(""), 3000);
  };

  // Save job
  const handleSaveJob = async (jobId) => {
    if (processingJob) return;

    try {
      setProcessingJob(jobId);

      await api.post("/saved-jobs", { jobId });

      const savedResponse = await api.get("/saved-jobs");
      setSavedJobs(savedResponse.savedJobs || []);

      showMessage("Job saved successfully!");
    } catch (err) {
      showMessage(err.message || "Unable to save job.");
    } finally {
      setProcessingJob("");
    }
  };

  // Apply for job
  const handleApplyJob = async (jobId) => {
    if (processingJob || appliedJobs.includes(String(jobId))) return;

    try {
      setProcessingJob(jobId);

      await api.post("/applications", {
        jobId,
        coverLetter: "",
      });

      setAppliedJobs((previous) => [
        ...previous,
        String(jobId),
      ]);

      showMessage("Application submitted successfully!");
    } catch (err) {
      showMessage(err.message || "Unable to submit application.");
    } finally {
      setProcessingJob("");
    }
  };

  // Experience options from job records
  const experienceOptions = [
    ...new Set(
      jobs
        .map((job) => job.experience)
        .filter(Boolean)
    ),
  ];

  // Search and filter
  const filteredJobs = jobs.filter((job) => {
    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      (job.title || "").toLowerCase().includes(searchText) ||
      (job.company || "").toLowerCase().includes(searchText) ||
      (job.location || "").toLowerCase().includes(searchText) ||
      (job.skills || []).some((skill) =>
        String(skill).toLowerCase().includes(searchText)
      );

    const matchesJobType =
      filter === "All" || job.jobType === filter;

    const matchesExperience =
      experienceFilter === "All" ||
      job.experience === experienceFilter;

    return (
      matchesSearch &&
      matchesJobType &&
      matchesExperience
    );
  });

  const internshipCount = jobs.filter(
    (job) => job.jobType === "Internship"
  ).length;

  const fullTimeCount = jobs.filter(
    (job) => job.jobType === "Full-time"
  ).length;

  const clearFilters = () => {
    setSearch("");
    setFilter("All");
    setExperienceFilter("All");
  };

  return (
    <div className="app-container">
      <Navbar />

      <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-content jobs-page">

          {/* Header */}
          <section className="jobs-header">
            <div>
              <span className="page-label">
                CAREER OPPORTUNITIES
              </span>

              <h1>Find Your Dream Job</h1>

              <p>
                Discover opportunities that match your skills,
                interests and career goals.
              </p>
            </div>

            <div className="jobs-header-icon">💼</div>
          </section>

          {/* Overview */}
          <section className="jobs-overview">
            <div>
              <h2>{jobs.length}</h2>
              <p>Featured Opportunities</p>
            </div>

            <div>
              <h2>{internshipCount}</h2>
              <p>Internship Roles</p>
            </div>

            <div>
              <h2>{fullTimeCount}</h2>
              <p>Full-Time Roles</p>
            </div>
          </section>

          {/* Search and Filters */}
          <section className="jobs-search-panel">
            <div className="jobs-search">
              <span>🔍</span>

              <input
                type="text"
                placeholder="Search job title, company or skills..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">All Opportunities</option>
              <option value="Internship">Internships</option>
              <option value="Full-time">Full Time</option>
              <option value="Part-time">Part Time</option>
              <option value="Remote">Remote</option>
            </select>

            <select
              value={experienceFilter}
              onChange={(e) =>
                setExperienceFilter(e.target.value)
              }
            >
              <option value="All">All Experience</option>

              {experienceOptions.map((experience) => (
                <option key={experience} value={experience}>
                  {experience}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="clear-filters-button"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          </section>

          {/* Results */}
          <div className="jobs-results-heading">
            <div>
              <h2>Available Opportunities</h2>
              <p>
                {filteredJobs.length} of {jobs.length} opportunities found
              </p>
            </div>
          </div>

          {message && (
            <p className="jobs-message">{message}</p>
          )}

          {loading ? (
            <div className="no-jobs">
              <h3>Loading opportunities...</h3>
            </div>
          ) : error ? (
            <div className="no-jobs">
              <h3>Unable to load jobs</h3>
              <p>{error}</p>
            </div>
          ) : (
            <section className="jobs-list">
              {filteredJobs.length > 0 ? (
                filteredJobs.map((job) => {
                  const jobId = String(job._id);

                  const isSaved = savedJobs.some(
                    (savedJob) =>
                      String(
                        savedJob.job?._id || savedJob.job
                      ) === jobId
                  );

                  const isApplied = appliedJobs.includes(jobId);
                  const isProcessing = processingJob === jobId;

                  return (
                    <article
                      className="job-card"
                      key={jobId}
                    >
                      <div className="job-card-top">
                        <div className="job-company-icon">
                          {job.company?.charAt(0) || "C"}
                        </div>

                        <span className="job-type">
                          {job.jobType || "Not specified"}
                        </span>
                      </div>

                      <h3>{job.title}</h3>

                      <p className="job-company">
                        {job.company}
                      </p>

                      <p className="job-description">
                        {job.description}
                      </p>

                      <div className="job-information">
                        <span>
                          📍 {job.location || "Not specified"}
                        </span>

                        <span>
                          💰 {job.salary || "Not specified"}
                        </span>

                        <span>
                          🎓 {job.experience || "Not specified"}
                        </span>
                      </div>

                      <div className="job-skills">
                        {(job.skills || []).map((skill) => (
                          <span key={skill}>{skill}</span>
                        ))}
                      </div>

                      <div className="job-card-footer">
                        <button
                          className="save-job-button"
                          type="button"
                          disabled={isSaved || Boolean(processingJob)}
                          onClick={() => handleSaveJob(jobId)}
                        >
                          {isSaved ? "✓ Saved" : "♡ Save Job"}
                        </button>

                        <button
                          className="apply-job-button"
                          type="button"
                          disabled={isApplied || Boolean(processingJob)}
                          onClick={() => handleApplyJob(jobId)}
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
                })
              ) : (
                <div className="no-jobs">
                  <h3>No matching jobs found</h3>

                  <p>
                    Try another search term or change your filters.
                  </p>

                  <button
                    type="button"
                    className="clear-filters-button"
                    onClick={clearFilters}
                  >
                    Clear Filters
                  </button>
                </div>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

export default Jobs;
