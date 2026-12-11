
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const companyName =
    localStorage.getItem("companyName") || "Tech Solutions";

  // Fetch all company jobs (active + closed)
  const fetchJobs = async () => {
    try {
      const response = await api.get("/jobs/company/my-jobs");
      setJobs(response.jobs || []);
    } catch (err) {
      setError(err.message || "Unable to load job vacancies.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Handle form inputs
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create or update job
  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    const jobData = {
      ...form,
      requirements: form.requirements
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      skills: form.skills
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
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
      setError("");
      setMessage("");

      await api.delete(`/jobs/${jobId}`);

      setMessage("Job vacancy closed successfully!");
      await fetchJobs();
    } catch (err) {
      setError(
        err.message || "Unable to close this job vacancy."
      );
    }
  };

  // Reopen job
  const handleReopenJob = async (jobId) => {
    try {
      setError("");
      setMessage("");

      await api.put(`/jobs/${jobId}/reopen`, {});

      setMessage("Job vacancy reopened successfully!");

      await fetchJobs();
    } catch (err) {
      setError(
        err.message || "Unable to reopen this job vacancy."
      );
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

  return (
    <div className="cq-manage-jobs">

      {/* TOP HEADER */}
      <header className="cq-manage-topbar">
        <Link to="/company/dashboard" className="cq-manage-brand">
          <span className="cq-manage-brand-icon">C</span>
          <span>CareerQuest</span>
        </Link>

        <Link
          to="/company/dashboard"
          className="cq-back-dashboard"
        >
          ← Back to Dashboard
        </Link>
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
                  onChange={handleChange}
                />
              </div>

              <div className="cq-form-field">
                <label>Application Link</label>
                <input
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
              <strong>{jobs.length}</strong>
              <span>Total Jobs</span>
            </div>

            <div>
              <strong>{activeJobs}</strong>
              <span>Active Jobs</span>
            </div>

            <div>
              <strong>{closedJobs}</strong>
              <span>Closed Jobs</span>
            </div>
          </div>

          {loading ? (
            <p className="cq-jobs-loading">
              Loading vacancies...
            </p>
          ) : jobs.length === 0 ? (
            <div className="cq-no-jobs">
              <h3>No job vacancies found</h3>
              <p>
                Publish your first job using the form above.
              </p>
            </div>
          ) : (
            <div className="cq-managed-job-list">

              {jobs.map((job) => (
                <article
                  className="cq-managed-job-card"
                  key={job._id}
                >

                  <div className="cq-managed-job-info">
                    <h3>{job.title}</h3>

                    <p>
                      {job.location} · {job.jobType} · {job.salary}
                    </p>

                    <span>{job.experience}</span>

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
                      onClick={() => handleEdit(job)}
                    >
                      Edit
                    </button>

                    {job.isActive ? (
                      <button
                        type="button"
                        className="cq-close-job-button"
                        onClick={() => handleCloseJob(job._id)}
                      >
                        Close Job
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="cq-edit-job-button"
                        onClick={() => handleReopenJob(job._id)}
                      >
                        Reopen Job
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
