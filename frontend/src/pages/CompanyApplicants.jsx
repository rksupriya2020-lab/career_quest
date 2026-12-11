
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../api/api";
import "./CompanyApplicants.css";

function CompanyApplicants() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  
const fetchApplicants = async () => {
  try {
    setLoading(true);
    setError("");

    const data = await api.get("/applications/company-applicants");

    console.log("Applicants received:", data);
    console.log("Applicant count:", data.count);

    setApplications(data.applications || []);

  } catch (err) {
    console.error("Applicants loading error:", err);
    setError(err.message || "Unable to load applicants.");
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    fetchApplicants();
  }, []);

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

  return (
    <div className="cq-applicants-page">
      <Navbar />

      <main className="cq-applicants-container">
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

        {message && (
          <div className="cq-applicants-success">{message}</div>
        )}

        {error && (
          <div className="cq-applicants-error">{error}</div>
        )}

        {loading ? (
          <div className="cq-applicants-empty">
            Loading applicants...
          </div>
        ) : applications.length === 0 ? (
          <div className="cq-applicants-empty">
            <h3>No applications yet</h3>
            <p>Applicants will appear here when students apply for your jobs.</p>
          </div>
        ) : (
          <div className="cq-applicants-list">
            {applications.map((application) => (
              <article
                className="cq-applicant-card"
                key={application._id}
              >
                <div className="cq-applicant-top">
                  <div>
                    <h2>{application.student?.name || "Unknown Student"}</h2>
                    <p>{application.student?.email || "No email available"}</p>
                  </div>

                  <span className={`cq-applicant-status ${application.status
                    .toLowerCase()
                    .replaceAll(" ", "-")}`}>
                    {application.status}
                  </span>
                </div>

                <div className="cq-applicant-details">
                  <div>
                    <span>Applied for</span>
                    <strong>{application.job?.title || "Job unavailable"}</strong>
                  </div>

                  <div>
                    <span>College</span>
                    <strong>{application.student?.college || "Not provided"}</strong>
                  </div>

                  <div>
                    <span>Degree</span>
                    <strong>{application.student?.degree || "Not provided"}</strong>
                  </div>

                  <div>
                    <span>Location</span>
                    <strong>{application.job?.location || "Not specified"}</strong>
                  </div>
                </div>

                <div className="cq-applicant-skills">
                  <span>Skills</span>
                  <div>
                    {application.student?.skills?.length > 0
                      ? application.student.skills.map((skill, index) => (
                          <span key={index}>{skill}</span>
                        ))
                      : "No skills provided"}
                  </div>
                </div>

                <div className="cq-applicant-cover">
                  <span>Cover Letter</span>
                  <p>
                    {application.coverLetter || "No cover letter submitted."}
                  </p>
                </div>

                <div className="cq-applicant-footer">
                  <span>
                    Applied on:{" "}
                    {new Date(application.appliedDate).toLocaleDateString("en-IN")}
                  </span>

                  <label>
                    Update Status
                    <select
                      value={application.status}
                      disabled={updatingId === application._id}
                      onChange={(e) =>
                        handleStatusChange(application._id, e.target.value)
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
                  <p className="cq-applicant-updating">Updating status...</p>
                )}
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default CompanyApplicants;
