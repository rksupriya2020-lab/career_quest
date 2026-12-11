
import { useEffect, useMemo, useState } from "react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import api from "../api/api";

function Guidance() {
  const [guidance, setGuidance] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchGuidance = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/guidance");
        setGuidance(response.guidance || []);
      } catch (err) {
        setError(err.message || "Unable to load guidance.");
      } finally {
        setLoading(false);
      }
    };

    fetchGuidance();
  }, []);

  const categories = ["All", "Career", "Skills", "Interview", "Learning"];

  const filteredGuidance = useMemo(() => {
    const searchText = search.toLowerCase().trim();

    return guidance.filter((item) => {
      const matchesCategory =
        category === "All" || item.category === category;

      const searchableText = [
        item.title,
        item.description,
        item.targetRole,
        item.category,
        ...(item.recommendedSkills || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        matchesCategory &&
        searchableText.includes(searchText)
      );
    });
  }, [guidance, search, category]);

  const skills = [
    ...new Set(
      guidance.flatMap((item) => item.recommendedSkills || [])
    ),
  ];

  const careers = filteredGuidance.filter(
    (item) => item.category === "Career" || item.targetRole
  );

  const roadmaps = filteredGuidance.filter(
    (item) =>
      item.category === "Skills" ||
      item.category === "Learning" ||
      item.recommendedSkills?.length > 0
  );

  const getSafeUrl = (value) => {
    if (typeof value !== "string") return null;

    try {
      const parsedUrl = new URL(value);

      if (
        parsedUrl.protocol === "http:" ||
        parsedUrl.protocol === "https:"
      ) {
        return parsedUrl.href;
      }

      return null;
    } catch {
      return null;
    }
  };

  return (
    <div className="app-container">
      <Navbar />

      <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-content professional-guidance">

          {/* Page Header */}
          <div className="professional-page-header">
            <div>
              <span className="professional-eyebrow">
                STUDENT DEVELOPMENT
              </span>

              <h1>Career Guidance</h1>

              <p>
                Explore career opportunities, identify essential skills
                and follow structured learning pathways.
              </p>
            </div>

            <div className="professional-header-label">
              <span className="status-dot"></span>
              Learning Centre
            </div>
          </div>

          {/* Search and Category Filters */}
          <section className="professional-guidance-section">
            <div className="professional-application-controls">
              <div className="professional-application-search">
                <span>⌕</span>

                <input
                  type="text"
                  placeholder="Search careers, skills or learning resources..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                className="professional-application-filter"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item === "All" ? "All Categories" : item}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {error && (
            <div className="professional-error">
              <p>{error}</p>

              <button
                type="button"
                onClick={() => window.location.reload()}
              >
                Try Again
              </button>
            </div>
          )}

          {/* Statistics */}
          <section className="professional-guidance-stats">
            <article className="professional-stat-box">
              <span className="professional-stat-icon">01</span>
              <div>
                <p>Total Resources</p>
                <h2>{loading ? "..." : guidance.length}</h2>
              </div>
            </article>

            <article className="professional-stat-box">
              <span className="professional-stat-icon">02</span>
              <div>
                <p>Recommended Skills</p>
                <h2>{loading ? "..." : skills.length}</h2>
              </div>
            </article>

            <article className="professional-stat-box">
              <span className="professional-stat-icon">03</span>
              <div>
                <p>Learning Pathways</p>
                <h2>{loading ? "..." : roadmaps.length}</h2>
              </div>
            </article>
          </section>

          {/* Career Recommendations */}
          <section className="professional-guidance-section">
            <div className="professional-section-heading">
              <div>
                <span>CAREER EXPLORATION</span>
                <h2>Recommended Career Paths</h2>
                <p>
                  Discover professional roles and the skills they require.
                </p>
              </div>

              <span className="professional-count">
                {careers.length} Resources
              </span>
            </div>

            {loading ? (
              <div className="professional-empty">
                Loading career recommendations...
              </div>
            ) : careers.length === 0 ? (
              <div className="professional-empty">
                No career recommendations available for this filter.
              </div>
            ) : (
              <div className="professional-career-grid">
                {careers.map((career) => (
                  <article
                    className="professional-career-card"
                    key={career._id}
                  >
                    <div className="professional-career-top">
                      <span className="professional-category">
                        {career.category || "Career"}
                      </span>

                      <span className="professional-card-number">
                        CAREER PATH
                      </span>
                    </div>

                    <h3>{career.title}</h3>

                    <p className="professional-career-description">
                      {career.description}
                    </p>

                    <div className="professional-role">
                      <span>Target Role</span>
                      <strong>
                        {career.targetRole || career.category}
                      </strong>
                    </div>

                    <div className="professional-skills">
                      <h4>Recommended Skills</h4>

                      <div className="professional-skill-tags">
                        {(career.recommendedSkills || []).map((skill) => (
                          <span key={skill}>{skill}</span>
                        ))}
                      </div>
                    </div>

                    <a
                      href="#professional-roadmap"
                      className="professional-card-link"
                    >
                      Explore Learning Roadmap →
                    </a>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Recommended Skills */}
          <section className="professional-guidance-section">
            <div className="professional-section-heading">
              <div>
                <span>SKILL DEVELOPMENT</span>
                <h2>Recommended Skills</h2>
                <p>
                  Key competencies identified in your career resources.
                </p>
              </div>
            </div>

            <div className="professional-skills-panel">
              {loading ? (
                <p>Loading recommended skills...</p>
              ) : skills.length === 0 ? (
                <p>No recommended skills available yet.</p>
              ) : (
                skills.map((skill, index) => (
                  <div className="professional-skill-row" key={skill}>
                    <div className="professional-skill-index">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <strong>{skill}</strong>
                    <span>Recommended</span>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Learning Roadmap */}
          <section
            className="professional-guidance-section"
            id="professional-roadmap"
          >
            <div className="professional-section-heading">
              <div>
                <span>STRUCTURED LEARNING</span>
                <h2>Learning Roadmap</h2>
                <p>
                  Follow the available learning resources step by step.
                </p>
              </div>

              <span className="professional-count">
                {roadmaps.length} Resources
              </span>
            </div>

            <div className="professional-roadmap-panel">
              {loading ? (
                <div className="professional-empty">
                  Loading learning resources...
                </div>
              ) : roadmaps.length === 0 ? (
                <div className="professional-empty">
                  No learning resources available for this filter.
                </div>
              ) : (
                roadmaps.map((step, index) => (
                  <article
                    className="professional-roadmap-item"
                    key={step._id}
                  >
                    <div className="professional-roadmap-number">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <div className="professional-roadmap-content">
                      <span>
                        {step.category || "LEARNING RESOURCE"}
                      </span>

                      <h3>{step.title}</h3>
                      <p>{step.description}</p>

                      {step.recommendedSkills?.length > 0 && (
                        <div className="professional-skill-tags">
                          {step.recommendedSkills.map((skill) => (
                            <span key={skill}>{skill}</span>
                          ))}
                        </div>
                      )}

                      {step.resources?.length > 0 && (
                        <div className="professional-resource-links">
                          {step.resources.map((resource, resourceIndex) => {
                            const resourceTitle =
                              typeof resource === "string"
                                ? resource
                                : resource.title || resource.url;

                            const url =
                              typeof resource === "string"
                                ? getSafeUrl(resource)
                                : getSafeUrl(resource.url);

                            return url ? (
                              <a
                                key={resourceIndex}
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {resourceTitle || url} ↗
                              </a>
                            ) : (
                              <p key={resourceIndex}>
                                {resourceTitle || "Resource"}
                              </p>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <span className="professional-roadmap-role">
                      {step.targetRole || step.category}
                    </span>
                  </article>
                ))
              )}
            </div>
          </section>

        </main>
      </div>
    </div>
  );
}

export default Guidance;
