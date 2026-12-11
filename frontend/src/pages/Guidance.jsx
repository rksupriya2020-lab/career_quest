
import { useEffect, useState } from "react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import api from "../api/api";

function Guidance() {
  const [guidance, setGuidance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchGuidance = async () => {
      try {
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

  const skills = [
    ...new Set(
      guidance.flatMap((item) => item.recommendedSkills || [])
    ),
  ];

  const careers = guidance.filter(
    (item) => item.targetRole || item.category === "Career"
  );

  const roadmaps = guidance.filter(
    (item) => item.category === "Skills" || item.recommendedSkills?.length
  );

  const displayedCareers = careers.length ? careers : guidance;
  const displayedRoadmaps = roadmaps.length ? roadmaps : guidance;

  return (
    <div className="app-container">
      <Navbar />

      <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-content professional-guidance">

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

          {error && (
            <div className="professional-error">{error}</div>
          )}

          <section className="professional-guidance-stats">
            <article className="professional-stat-box">
              <span className="professional-stat-icon">01</span>
              <div>
                <p>Total Resources</p>
                <h2>{guidance.length}</h2>
              </div>
            </article>

            <article className="professional-stat-box">
              <span className="professional-stat-icon">02</span>
              <div>
                <p>Recommended Skills</p>
                <h2>{skills.length}</h2>
              </div>
            </article>

            <article className="professional-stat-box">
              <span className="professional-stat-icon">03</span>
              <div>
                <p>Learning Pathways</p>
                <h2>{roadmaps.length}</h2>
              </div>
            </article>
          </section>

          <section className="professional-guidance-section">
            <div className="professional-section-heading">
              <div>
                <span>CAREER EXPLORATION</span>
                <h2>Recommended Career Paths</h2>
                <p>Discover professional roles and the skills they require.</p>
              </div>
              <span className="professional-count">
                {displayedCareers.length} Resources
              </span>
            </div>

            {loading ? (
              <div className="professional-empty">
                Loading career recommendations...
              </div>
            ) : displayedCareers.length === 0 ? (
              <div className="professional-empty">
                No career recommendations available yet.
              </div>
            ) : (
              <div className="professional-career-grid">
                {displayedCareers.map((career) => (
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

          <section className="professional-guidance-section">
            <div className="professional-section-heading">
              <div>
                <span>SKILL DEVELOPMENT</span>
                <h2>Recommended Skills</h2>
                <p>Key competencies identified in your career resources.</p>
              </div>
            </div>

            <div className="professional-skills-panel">
              {skills.length === 0 ? (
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

          <section
            className="professional-guidance-section"
            id="professional-roadmap"
          >
            <div className="professional-section-heading">
              <div>
                <span>STRUCTURED LEARNING</span>
                <h2>Learning Roadmap</h2>
                <p>Follow the available learning resources step by step.</p>
              </div>
              <span className="professional-count">
                {displayedRoadmaps.length} Steps
              </span>
            </div>

            <div className="professional-roadmap-panel">
              {loading ? (
                <div className="professional-empty">
                  Loading learning resources...
                </div>
              ) : displayedRoadmaps.length === 0 ? (
                <div className="professional-empty">
                  No learning resources available yet.
                </div>
              ) : (
                displayedRoadmaps.map((step, index) => (
                  <article
                    className="professional-roadmap-item"
                    key={step._id}
                  >
                    <div className="professional-roadmap-number">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <div className="professional-roadmap-content">
                      <span>{step.category || "LEARNING RESOURCE"}</span>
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
                            const url =
                              typeof resource === "string"
                                ? null
                                : resource.url;

                            return url ? (
                              <a
                                key={resourceIndex}
                                href={url}
                                target="_blank"
                                rel="noreferrer"
                              >
                                {resource.title || url} ↗
                              </a>
                            ) : (
                              <p key={resourceIndex}>
                                {resource}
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
