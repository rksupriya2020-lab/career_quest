
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/api";
import "./CompanyJobs.css";

const initialForm = {
  title: "",
  location: "",
  jobType: "Full-time",
  salary: "",
  description: "",
  requirements: "",
  skills: "",
  experience: "Fresher",
  applicationLink: "",
  deadline: "",
};

function CompanyJobs() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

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

  // Fetch company jobs
  const fetchJobs = useCallback(async () => {
    try {
      setError("");

      const response = await api.get("/jobs/company/my-jobs");
      setJobs(response.jobs || []);
    } catch (err) {
      setError(err.message || "Unable to load job vacancies.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  // Handle form inputs
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Validate job details
  const validateForm = () => {
    if (!form.title.trim()) {
      return "Please enter the job title.";
    }

    if (!form.description.trim()) {
      return "Please enter the job description.";
    }

    if (form.deadline) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const deadline = new Date(`${form.deadline}T00:00:00`);

      if (Number.isNaN(deadline.getTime())) {
        return "Please enter a valid application deadline.";
      }

      if (deadline < today) {
        return "Application deadline cannot be in the past.";
      }
    }

    if (form.applicationLink.trim()) {
      try {
        const url = new URL(form.applicationLink.trim());

        if (!["http:", "https:"].includes(url.protocol)) {
          return "Application link must use HTTP or HTTPS.";
        }
      } catch {
        return "Please enter a valid application link.";
      }
    }

    return "";
  };

  // Create or update job
  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      setMessage("");
      return;
    }

    setSaving(true);
    setMessage("");
    setError("");

    const jobData = {
      ...form,
      title: form.title.trim(),
      location: form.location.trim(),
      salary: form.salary.trim(),
      description: form.description.trim(),
      experience: form.experience.trim(),
      applicationLink: form.applicationLink.trim(),
      requirements: form.requirements
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      skills: [
        ...new Map(
          form.skills
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean)
            .map((skill) => [skill.toLowerCase(), skill])
        ).values(),
      ],
      deadline: form.deadline || null,
    };

    try {
      if (editingId) {
        await api.put(`/jobs/${editingId}`, jobData);
        setMessage("Job vacancy updated successfully!");
      } else {
        await api.post("/jobs", jobData);
        setMessage("New job vacancy published successfully!");
      }

      setForm(initialForm);
      setEditingId(null);

      await fetchJobs();
    } catch (err) {
      setError(
        err.message ||
          "Unable to save the job vacancy. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Edit job
  const handleEdit = (job) => {
    setEditingId(job._id);

    setForm({
      title: job.title || "",
      location: job.location || "",
      jobType: job.jobType || "Full-time",
      salary: job.salary || "",
      description: job.description || "",
      requirements: (job.requirements || []).join(", "),
      skills: (job.skills || []).join(", "),
      experience: job.experience || "Fresher",
      applicationLink: job.applicationLink || "",
      deadline: job.deadline
        ? job.deadline.slice(0, 10)
        : "",
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Close job
  const handleCloseJob = async (jobId) => {
    const confirmed = window.confirm(
      "Are you sure you want to close this job vacancy?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(jobId);
      setError("");
      setMessage("");

      await api.delete(`/jobs/${jobId}`);

      setMessage("Job vacancy closed successfully!");
      await fetchJobs();
    } catch (err) {
      setError(err.message || "Unable to close this job vacancy.");
    } finally {
      setActionLoading("");
    }
  };

  // Reopen job
  const handleReopenJob = async (jobId) => {
    try {
      setActionLoading(jobId);
      setError("");
      setMessage("");

      await api.put(`/jobs/${jobId}/reopen`, {});

      setMessage("Job vacancy reopened successfully!");
      await fetchJobs();
    } catch (err) {
      setError(err.message || "Unable to reopen this job vacancy.");
    } finally {
      setActionLoading("");
    }
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
    setMessage("");
    setError("");
  };

  const activeJobs = jobs.filter((job) => job.isActive).length;
  const closedJobs = jobs.length - activeJobs;

  // Search and filter jobs
  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const searchText = [
        job.title,
        job.location,
        job.jobType,
        job.salary,
        job.experience,
        ...(job.skills || []),
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && job.isActive) ||
        (statusFilter === "Closed" && !job.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [jobs, search, statusFilter]);

  return (
    <div className="cq-manage-jobs">

      {/* TOP HEADER */}
      <header className="cq-manage-topbar">
        <Link to="/company/dashboard" className="cq-manage-brand">
          <span className="cq-manage-brand-icon">C</span>
          <span>CareerQuest</span>
        </Link>

        <div className="cq-manage-header-actions">
          <span className="cq-manage-company-name">
            {companyName}
          </span>

          <Link
            to="/company/dashboard"
            className="cq-back-dashboard"
          >
            ← Back to Dashboard
          </Link>

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </header>

      <main className="cq-manage-content">

        {/* PAGE HEADING */}
        <section className="cq-manage-heading">
          <div>
            <span>COMPANY WORKSPACE</span>
            <h1>Manage Job Vacancies</h1>
            <p>
              Publish new opportunities and manage your company's
              existing job openings.
            </p>
          </div>
        </section>

        {/* SUCCESS AND ERROR MESSAGES */}
        {message && (
          <div className="cq-manage-success">{message}</div>
        )}

        {error && (
          <div className="cq-manage-error">{error}</div>
        )}

        {/* JOB FORM */}
        <section className="cq-job-form-panel">

          <div className="cq-job-form-heading">
            <div>
              <h2>
                {editingId ? "Edit Job Vacancy" : "Post a New Job"}
              </h2>
              <p>
                Enter the job details below to publish an opportunity.
              </p>
            </div>

            {editingId && (
              <button
                type="button"
                className="cq-cancel-edit"
                onClick={cancelEdit}
                disabled={saving}
              >
                Cancel Editing
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit}>
            <div className="cq-job-form-grid">

              <div className="cq-form-field">
                <label>Job Title *</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Java Developer"
                  maxLength={100}
                  required
                />
              </div>

              <div className="cq-form-field">
                <label>Company Name</label>
                <input value={companyName} disabled />
              </div>

              <div className="cq-form-field">
                <label>Location</label>
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="e.g. Coimbatore"
                />
              </div>

              <div className="cq-form-field">
                <label>Job Type</label>
                <select
                  name="jobType"
                  value={form.jobType}
                  onChange={handleChange}
                >
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Internship</option>
                  <option>Remote</option>
                </select>
              </div>

              <div className="cq-form-field">
                <label>Salary</label>
                <input
                  name="salary"
                  value={form.salary}
                  onChange={handleChange}
                  placeholder="e.g. 4-6 LPA"
                />
              </div>

              <div className="cq-form-field">
                <label>Experience</label>
                <input
                  name="experience"
                  value={form.experience}
                  onChange={handleChange}
                  placeholder="e.g. Fresher"
                />
              </div>

              <div className="cq-form-field">
                <label>Required Skills</label>
                <input
                  name="skills"
                  value={form.skills}
                  onChange={handleChange}
                  placeholder="Java, SQL, React"
                />
                <small>Separate each skill with a comma.</small>
              </div>

              <div className="cq-form-field">
                <label>Requirements</label>
                <input
                  name="requirements"
                  value={form.requirements}
                  onChange={handleChange}
                  placeholder="Java knowledge, Problem solving"
                />
                <small>
                  Separate each requirement with a comma.
                </small>
              </div>

              <div className="cq-form-field">
                <label>Application Deadline</label>
                <input
                  type="date"
                  name="deadline"
                  value={form.deadline}
                  min={new Date().toLocaleDateString("en-CA")}
                  onChange={handleChange}
                />
              </div>

              <div className="cq-form-field">
                <label>Application Link</label>
                <input
                  type="url"
                  name="applicationLink"
                  value={form.applicationLink}
                  onChange={handleChange}
                  placeholder="https://example.com/apply"
                />
              </div>

              <div className="cq-form-field cq-full-width">
                <label>Job Description *</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the role, responsibilities and expectations..."
                  rows="5"
                  maxLength={5000}
                  required
                />
              </div>

            </div>

            <div className="cq-job-form-actions">
              <button
                type="submit"
                className="cq-publish-job-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Job Vacancy"
                    : "Publish Job Vacancy"}
              </button>
            </div>
          </form>
        </section>

        {/* EXISTING JOBS */}
        <section className="cq-existing-jobs">

          <div className="cq-existing-jobs-heading">
            <div>
              <h2>Your Published Jobs</h2>
              <p>
                View and manage all your published job opportunities.
              </p>
            </div>

            <span>
              {jobs.length} Total Jobs · {activeJobs} Active
            </span>
          </div>

          {/* JOB SUMMARY */}
          <div className="cq-job-summary">
            <div>
              <strong>{loading ? "—" : jobs.length}</strong>
              <span>Total Jobs</span>
            </div>

            <div>
              <strong>{loading ? "—" : activeJobs}</strong>
              <span>Active Jobs</span>
            </div>

            <div>
              <strong>{loading ? "—" : closedJobs}</strong>
              <span>Closed Jobs</span>
            </div>
          </div>

          {/* SEARCH AND FILTER */}
          <div className="cq-job-search-controls">
            <input
              type="search"
              placeholder="Search job title, location or skills..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search company jobs"
            />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter jobs by status"
            >
              <option value="All">All Jobs</option>
              <option value="Active">Active Jobs</option>
              <option value="Closed">Closed Jobs</option>
            </select>
          </div>

          {loading ? (
            <p className="cq-jobs-loading">
              Loading vacancies...
            </p>
          ) : jobsErrorMessage() ? (
            <div className="cq-no-jobs">
              <h3>Unable to load job vacancies</h3>
              <p>{error}</p>

              <button type="button" onClick={fetchJobs}>
                Retry
              </button>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="cq-no-jobs">
              <h3>
                {jobs.length === 0
                  ? "No job vacancies found"
                  : "No matching jobs found"}
              </h3>

              <p>
                {jobs.length === 0
                  ? "Publish your first job using the form above."
                  : "Try changing your search or status filter."}
              </p>
            </div>
          ) : (
            <div className="cq-managed-job-list">

              {filteredJobs.map((job) => (
                <article
                  className="cq-managed-job-card"
                  key={job._id}
                >

                  <div className="cq-managed-job-info">
                    <h3>{job.title}</h3>

                    <p>
                      {job.location || "Location not specified"} ·{" "}
                      {job.jobType} ·{" "}
                      {job.salary || "Salary not disclosed"}
                    </p>

                    <span>{job.experience || "Not specified"}</span>

                    <div>
                      <span
                        className={
                          job.isActive
                            ? "cq-job-status active"
                            : "cq-job-status closed"
                        }
                      >
                        {job.isActive ? "Active" : "Closed"}
                      </span>
                    </div>
                  </div>

                  <div className="cq-managed-job-actions">

                    <button
                      type="button"
                      className="cq-edit-job-button"
                      disabled={Boolean(actionLoading) || saving}
                      onClick={() => handleEdit(job)}
                    >
                      Edit
                    </button>

                    {job.isActive ? (
                      <button
                        type="button"
                        className="cq-close-job-button"
                        disabled={Boolean(actionLoading) || saving}
                        onClick={() => handleCloseJob(job._id)}
                      >
                        {actionLoading === job._id
                          ? "Please wait..."
                          : "Close Job"}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="cq-edit-job-button"
                        disabled={Boolean(actionLoading) || saving}
                        onClick={() => handleReopenJob(job._id)}
                      >
                        {actionLoading === job._id
                          ? "Please wait..."
                          : "Reopen Job"}
                      </button>
                    )}

                  </div>
                </article>
              ))}

            </div>
          )}
        </section>

      </main>
    </div>
  );
}

export default CompanyJobs;
