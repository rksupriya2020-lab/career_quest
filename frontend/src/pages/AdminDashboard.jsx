
import { useCallback, useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../api/api";

function AdminDashboard() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  // Fetch pending companies
  const fetchPendingCompanies = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await api.get("/admin/pending-companies");
      setCompanies(data.companies || []);
    } catch (err) {
      console.error("Unable to load pending companies:", err);
      setError(err.message || "Failed to load pending companies.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPendingCompanies();
  }, [fetchPendingCompanies]);

  // Validate website URL
  const getSafeWebsite = (website) => {
    if (!website) return "";

    try {
      const url = new URL(website);

      if (!["http:", "https:"].includes(url.protocol)) {
        return "";
      }

      return url.href;
    } catch {
      return "";
    }
  };

  // Approve or reject company
  const handleApproval = async (companyId, status) => {
    const action = status === "approved" ? "approve" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this company?`
    );

    if (!confirmed) return;

    try {
      setActionId(companyId);
      setError("");
      setMessage("");

      const data = await api.put(
        `/admin/approve-company/${companyId}`,
        { status }
      );

      setMessage(
        data.message || `Company ${status} successfully.`
      );

      setCompanies((previous) =>
        previous.filter((company) => company._id !== companyId)
      );
    } catch (err) {
      setError(
        err.message || "Unable to update company approval."
      );
    } finally {
      setActionId(null);
    }
  };

  // Search pending companies
  const filteredCompanies = useMemo(() => {
    return companies.filter((company) => {
      const searchText = [
        company.companyName,
        company.name,
        company.email,
        company.companyDescription,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchText.includes(search.trim().toLowerCase());
    });
  }, [companies, search]);

  return (
    <div style={styles.page}>
      <Navbar />

      <main style={styles.container}>

        {/* PAGE HEADER */}
        <div style={styles.header}>
          <div>
            <p style={styles.eyebrow}>ADMINISTRATION</p>
            <h1 style={styles.heading}>Admin Dashboard</h1>
            <p style={styles.subtitle}>
              Manage company registrations and platform approvals.
            </p>
          </div>
        </div>

        {/* SUMMARY */}
        <section style={styles.summaryCard}>
          <div>
            <p style={styles.cardLabel}>Pending Company Approvals</p>

            <h2 style={styles.count}>
              {loading ? "—" : companies.length}
            </h2>

            <p style={styles.cardDescription}>
              Companies waiting for your review
            </p>
          </div>

          <div style={styles.icon}>🏢</div>
        </section>

        {/* COMPANY REGISTRATIONS */}
        <section style={styles.section}>

          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>
                Company Registrations
              </h2>

              <p style={styles.sectionSubtitle}>
                Review and approve companies before they can post jobs.
              </p>
            </div>

            <button
              type="button"
              style={styles.refreshButton}
              onClick={fetchPendingCompanies}
              disabled={loading || actionId !== null}
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {/* SEARCH */}
          <div style={styles.searchContainer}>
            <input
              type="search"
              placeholder="Search company name, contact person or email..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              style={styles.searchInput}
              aria-label="Search pending companies"
            />
          </div>

          {/* MESSAGES */}
          {message && (
            <p style={styles.successMessage}>
              {message}
            </p>
          )}

          {error && (
            <p style={styles.errorMessage}>
              {error}
            </p>
          )}

          {/* LOADING AND ERROR STATES */}
          {loading ? (
            <p style={styles.infoMessage}>
              Loading company registrations...
            </p>
          ) : error && companies.length === 0 ? (
            <div style={styles.emptyState}>
              <h3>Unable to load registrations</h3>
              <p>Please check your connection and try again.</p>

              <button
                type="button"
                style={styles.refreshButton}
                onClick={fetchPendingCompanies}
              >
                Retry
              </button>
            </div>
          ) : companies.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={{ fontSize: "38px" }}>✓</div>
              <h3>No Pending Approvals</h3>
              <p>
                There are no company registrations waiting for review.
              </p>
            </div>
          ) : filteredCompanies.length === 0 ? (
            <div style={styles.emptyState}>
              <h3>No Matching Companies</h3>
              <p>
                Try another company name, contact person or email.
              </p>
            </div>
          ) : (
            <div style={styles.companyList}>
              {filteredCompanies.map((company) => {
                const safeWebsite = getSafeWebsite(
                  company.companyWebsite
                );

                return (
                  <div
                    key={company._id}
                    style={styles.companyCard}
                  >

                    {/* COMPANY HEADER */}
                    <div style={styles.companyHeader}>
                      <div>
                        <h3 style={styles.companyName}>
                          {company.companyName || company.name}
                        </h3>

                        <p style={styles.email}>
                          {company.email || "No email provided"}
                        </p>
                      </div>

                      <span style={styles.pendingBadge}>
                        Pending
                      </span>
                    </div>

                    {/* COMPANY DETAILS */}
                    <div style={styles.details}>
                      <p>
                        <strong>Contact Person:</strong>{" "}
                        {company.name || "Not provided"}
                      </p>

                      <p>
                        <strong>Description:</strong>{" "}
                        {company.companyDescription || "Not provided"}
                      </p>

                      <p>
                        <strong>Website:</strong>{" "}
                        {safeWebsite ? (
                          <a
                            href={safeWebsite}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={styles.website}
                          >
                            {company.companyWebsite}
                          </a>
                        ) : (
                          "Not provided"
                        )}
                      </p>
                    </div>

                    {/* APPROVAL ACTIONS */}
                    <div style={styles.actions}>
                      <button
                        type="button"
                        style={{
                          ...styles.approveButton,
                          opacity: actionId !== null ? 0.6 : 1,
                        }}
                        onClick={() =>
                          handleApproval(company._id, "approved")
                        }
                        disabled={actionId !== null}
                      >
                        {actionId === company._id
                          ? "Processing..."
                          : "Approve Company"}
                      </button>

                      <button
                        type="button"
                        style={{
                          ...styles.rejectButton,
                          opacity: actionId !== null ? 0.6 : 1,
                        }}
                        onClick={() =>
                          handleApproval(company._id, "rejected")
                        }
                        disabled={actionId !== null}
                      >
                        Reject
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          )}

        </section>
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f5f7fb",
    color: "#26344d",
  },

  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "40px 25px",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    marginBottom: "30px",
  },

  eyebrow: {
    color: "#6476d9",
    fontSize: "12px",
    fontWeight: "700",
    letterSpacing: "1.5px",
  },

  heading: {
    fontSize: "30px",
    margin: "8px 0",
  },

  subtitle: {
    color: "#8490a3",
    fontSize: "14px",
  },

  summaryCard: {
    background: "#fff",
    border: "1px solid #e5eaf2",
    borderRadius: "14px",
    padding: "25px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    maxWidth: "350px",
    marginBottom: "35px",
  },

  cardLabel: {
    color: "#718096",
    fontSize: "14px",
  },

  count: {
    fontSize: "32px",
    margin: "8px 0",
    color: "#5265cf",
  },

  cardDescription: {
    color: "#98a2b3",
    fontSize: "12px",
  },

  icon: {
    fontSize: "35px",
  },

  section: {
    background: "#fff",
    border: "1px solid #e5eaf2",
    borderRadius: "14px",
    padding: "25px",
  },

  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    marginBottom: "20px",
  },

  sectionTitle: {
    fontSize: "20px",
    margin: "0 0 8px",
  },

  sectionSubtitle: {
    color: "#8490a3",
    fontSize: "13px",
  },

  refreshButton: {
    padding: "10px 18px",
    background: "#f0f2ff",
    color: "#5265cf",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "600",
  },

  searchContainer: {
    marginBottom: "22px",
  },

  searchInput: {
    width: "100%",
    maxWidth: "500px",
    padding: "12px 15px",
    border: "1px solid #dce2ec",
    borderRadius: "8px",
    outline: "none",
    fontSize: "14px",
    boxSizing: "border-box",
  },

  companyList: {
    display: "grid",
    gap: "18px",
  },

  companyCard: {
    border: "1px solid #e5eaf2",
    borderRadius: "12px",
    padding: "22px",
  },

  companyHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
  },

  companyName: {
    fontSize: "17px",
    margin: "0 0 7px",
  },

  email: {
    color: "#8490a3",
    fontSize: "13px",
  },

  pendingBadge: {
    background: "#fff5df",
    color: "#a66b0b",
    padding: "7px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
  },

  details: {
    color: "#66748a",
    fontSize: "13px",
    lineHeight: "1.8",
    margin: "18px 0",
    overflowWrap: "anywhere",
  },

  website: {
    color: "#5265cf",
  },

  actions: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
  },

  approveButton: {
    background: "#5265cf",
    color: "#fff",
    border: "none",
    borderRadius: "7px",
    padding: "11px 17px",
    cursor: "pointer",
    fontWeight: "600",
  },

  rejectButton: {
    background: "#fff",
    color: "#d34b55",
    border: "1px solid #f0c9cc",
    borderRadius: "7px",
    padding: "11px 17px",
    cursor: "pointer",
    fontWeight: "600",
  },

  emptyState: {
    textAlign: "center",
    padding: "45px 15px",
    color: "#8490a3",
  },

  infoMessage: {
    color: "#8490a3",
    padding: "20px 0",
  },

  successMessage: {
    background: "#e9f8ef",
    color: "#23834c",
    padding: "12px",
    borderRadius: "7px",
  },

  errorMessage: {
    background: "#fff0f0",
    color: "#c43e46",
    padding: "12px",
    borderRadius: "7px",
  },
};

export default AdminDashboard;
