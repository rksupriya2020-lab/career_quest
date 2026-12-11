
import { useEffect, useState } from "react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import api from "../api/api";

const initialProfile = {
  name: "",
  email: "",
  phone: "",
  college: "",
  degree: "",
  graduationYear: "",
  skills: [],
};

function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [profile, setProfile] = useState(initialProfile);
  const [originalProfile, setOriginalProfile] = useState(initialProfile);
  const [skillsInput, setSkillsInput] = useState("");

  const projects = [
    {
      name: "CareerQuest",
      technology: "React, Node.js, Express, MongoDB",
      description:
        "A smart career guidance and job opportunity management platform for students.",
    },
    {
      name: "Automated Municipal Stormwater Grid",
      technology: "Java, Spring Boot, MySQL",
      description:
        "A smart monitoring platform designed to manage stormwater pumping stations and support urban flood prevention.",
    },
  ];

  const about =
    "Motivated engineering student interested in software development, problem-solving and emerging technologies. Passionate about learning new skills and building practical projects.";

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/students/profile");
      const student = response.student;

      if (!student) {
        throw new Error("Profile information was not returned by the server.");
      }

      const studentSkills = Array.isArray(student.skills)
        ? student.skills
        : [];

      const loadedProfile = {
        name: student.name || "",
        email: student.email || "",
        phone: student.phone || "",
        college: student.college || "",
        degree: student.degree || "",
        graduationYear: student.graduationYear || "",
        skills: studentSkills,
      };

      setProfile(loadedProfile);
      setOriginalProfile(loadedProfile);
      setSkillsInput(studentSkills.join(", "));
    } catch (err) {
      setError(err.message || "Unable to load profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const updateProfile = (field, value) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleCancel = () => {
    setProfile(originalProfile);
    setSkillsInput(originalProfile.skills.join(", "));
    setIsEditing(false);
    setMessage("");
    setError("");
  };

  const handleSave = async () => {
    const name = profile.name.trim();
    const phone = profile.phone.trim();
    const college = profile.college.trim();
    const degree = profile.degree.trim();
    const graduationYear = String(profile.graduationYear).trim();

    if (!name) {
      setError("Please enter your full name.");
      return;
    }

    if (phone && !/^\+?[\d\s()-]{7,15}$/.test(phone)) {
      setError("Please enter a valid phone number.");
      return;
    }

    if (
      graduationYear &&
      (!/^\d{4}$/.test(graduationYear) ||
        Number(graduationYear) < 1900 ||
        Number(graduationYear) > 2100)
    ) {
      setError("Please enter a valid four-digit graduation year.");
      return;
    }

    const normalizedSkills = [
      ...new Map(
        skillsInput
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean)
          .map((skill) => [skill.toLowerCase(), skill])
      ).values(),
    ];

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const updatedData = {
        name,
        phone,
        college,
        degree,
        skills: normalizedSkills,
        ...(graduationYear
          ? { graduationYear: Number(graduationYear) }
          : {}),
      };

      const response = await api.put("/students/profile", updatedData);
      const student = response.student;

      if (!student) {
        throw new Error("The updated profile was not returned by the server.");
      }

      const studentSkills = Array.isArray(student.skills)
        ? student.skills
        : [];

      const updatedProfile = {
        name: student.name || "",
        email: student.email || "",
        phone: student.phone || "",
        college: student.college || "",
        degree: student.degree || "",
        graduationYear: student.graduationYear || "",
        skills: studentSkills,
      };

      setProfile(updatedProfile);
      setOriginalProfile(updatedProfile);
      setSkillsInput(studentSkills.join(", "));
      setMessage("Profile updated successfully!");
      setIsEditing(false);
    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const completedFields = [
    profile.name,
    profile.email,
    profile.phone,
    profile.college,
    profile.degree,
    profile.graduationYear,
    profile.skills.length > 0,
  ].filter(Boolean).length;

  const profileStrength = Math.round((completedFields / 7) * 100);

  if (loading) {
    return (
      <div className="app-container">
        <Navbar />

        <div className="dashboard-layout">
          <Sidebar />

          <main className="dashboard-content professional-profile-page">
            <p>Loading your profile...</p>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Navbar />

      <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-content professional-profile-page">

          {/* Header */}
          <section className="professional-page-header">
            <div>
              <span className="professional-eyebrow">
                STUDENT ACCOUNT
              </span>

              <h1>My Profile</h1>

              <p className="professional-header-label">
                Manage your personal information, academic background and
                professional achievements.
              </p>
            </div>

            <div className="profile-reference">
              <span>PROFILE STATUS</span>
              <strong>{profileStrength}%</strong>
            </div>
          </section>

          {message && (
            <div className="professional-profile-message success">
              {message}
            </div>
          )}

          {error && (
            <div className="professional-profile-message error">
              {error}
            </div>
          )}

          {/* Profile Overview */}
          <section className="professional-profile-overview">
            <div className="professional-profile-avatar">
              {profile.name
                ? profile.name.charAt(0).toUpperCase()
                : "S"}
            </div>

            <div className="professional-profile-identity">
              <span className="professional-eyebrow">
                STUDENT PROFILE
              </span>

              <h2>{profile.name || "Student Name"}</h2>
              <p>{profile.degree || "Degree not added"}</p>
              <span>{profile.college || "College not added"}</span>
            </div>

            <button
              type="button"
              className="professional-edit-button"
              onClick={() => {
                if (isEditing) {
                  handleCancel();
                } else {
                  setIsEditing(true);
                  setMessage("");
                  setError("");
                }
              }}
            >
              {isEditing ? "Cancel Editing" : "Edit Profile"}
            </button>
          </section>

          {/* Edit Form */}
          {isEditing && (
            <section className="professional-profile-section">
              <div className="professional-section-heading">
                <div>
                  <span className="professional-eyebrow">
                    ACCOUNT SETTINGS
                  </span>

                  <h2>Edit Personal Information</h2>
                  <p>Update your details and save your changes.</p>
                </div>
              </div>

              <div className="professional-profile-edit-grid">
                <label>
                  Full Name
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) =>
                      updateProfile("name", e.target.value)
                    }
                  />
                </label>

                <label>
                  Email Address
                  <input
                    type="email"
                    value={profile.email}
                    readOnly
                  />
                  <small>Email address cannot be changed here.</small>
                </label>

                <label>
                  Phone Number
                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(e) =>
                      updateProfile("phone", e.target.value)
                    }
                    placeholder="Enter phone number"
                  />
                </label>

                <label>
                  College
                  <input
                    type="text"
                    value={profile.college}
                    onChange={(e) =>
                      updateProfile("college", e.target.value)
                    }
                  />
                </label>

                <label>
                  Degree
                  <input
                    type="text"
                    value={profile.degree}
                    onChange={(e) =>
                      updateProfile("degree", e.target.value)
                    }
                  />
                </label>

                <label>
                  Graduation Year
                  <input
                    type="number"
                    min="1900"
                    max="2100"
                    value={profile.graduationYear}
                    onChange={(e) =>
                      updateProfile("graduationYear", e.target.value)
                    }
                  />
                </label>

                <label className="professional-profile-skills-input">
                  Technical Skills
                  <input
                    type="text"
                    value={skillsInput}
                    onChange={(e) => setSkillsInput(e.target.value)}
                    placeholder="Java, React, MySQL, Python"
                  />
                  <small>Separate each skill with a comma.</small>
                </label>
              </div>

              <button
                type="button"
                className="professional-edit-button"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </section>
          )}

          {/* Personal Details and Profile Strength */}
          <section className="professional-profile-grid">

            <div className="professional-profile-section">
              <div className="professional-section-heading">
                <div>
                  <span className="professional-eyebrow">
                    CONTACT DETAILS
                  </span>

                  <h2>Personal Information</h2>
                </div>
              </div>

              <div className="professional-profile-details">
                <div>
                  <span>Email Address</span>
                  <strong>{profile.email || "Not provided"}</strong>
                </div>

                <div>
                  <span>Phone Number</span>
                  <strong>{profile.phone || "Not provided"}</strong>
                </div>

                <div>
                  <span>College</span>
                  <strong>{profile.college || "Not provided"}</strong>
                </div>

                <div>
                  <span>Graduation Year</span>
                  <strong>{profile.graduationYear || "Not provided"}</strong>
                </div>
              </div>
            </div>

            <div className="professional-profile-section">
              <div className="professional-section-heading">
                <div>
                  <span className="professional-eyebrow">
                    PROFILE COMPLETION
                  </span>

                  <h2>Profile Strength</h2>
                </div>
              </div>

              <div className="professional-strength-content">
                <div className="professional-strength-number">
                  {profileStrength}%
                </div>

                <div>
                  <h3>
                    {profileStrength >= 85
                      ? "Great Progress"
                      : profileStrength >= 50
                      ? "Good Progress"
                      : "Getting Started"}
                  </h3>

                  <p>
                    Complete your profile to improve your professional
                    presence.
                  </p>
                </div>
              </div>

              <div className="professional-strength-track">
                <div style={{ width: `${profileStrength}%` }}></div>
              </div>

              <p className="professional-strength-caption">
                {completedFields} of 7 profile sections completed
              </p>
            </div>

          </section>

          {/* About */}
          <section className="professional-profile-section">
            <div className="professional-section-heading">
              <div>
                <span className="professional-eyebrow">
                  INTRODUCTION
                </span>

                <h2>About Me</h2>
                <p>Your professional introduction.</p>
              </div>
            </div>

            <p className="professional-about-text">{about}</p>
          </section>

          {/* Education */}
          <section className="professional-profile-section">
            <div className="professional-section-heading">
              <div>
                <span className="professional-eyebrow">
                  ACADEMIC BACKGROUND
                </span>

                <h2>Education</h2>
                <p>Your academic qualification details.</p>
              </div>
            </div>

            <div className="professional-education-record">
              <div className="professional-education-marker">01</div>

              <div>
                <h3>{profile.degree || "Degree not added"}</h3>
                <p>{profile.college || "College not added"}</p>

                <span>
                  Expected Graduation:{" "}
                  {profile.graduationYear || "Not specified"}
                </span>
              </div>
            </div>
          </section>

          {/* Skills */}
          <section className="professional-profile-section">
            <div className="professional-section-heading">
              <div>
                <span className="professional-eyebrow">
                  TECHNICAL EXPERTISE
                </span>

                <h2>Technical Skills</h2>
                <p>Technologies and abilities you are developing.</p>
              </div>

              <span className="professional-count">
                {profile.skills.length} Skills
              </span>
            </div>

            <div className="professional-profile-skills">
              {profile.skills.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}

              {profile.skills.length === 0 && (
                <p>No skills added yet. Use Edit Profile to add skills.</p>
              )}
            </div>
          </section>

          {/* Projects */}
          <section className="professional-profile-section">
            <div className="professional-section-heading">
              <div>
                <span className="professional-eyebrow">
                  PRACTICAL EXPERIENCE
                </span>

                <h2>Projects & Experience</h2>
                <p>Selected projects demonstrating practical work.</p>
              </div>
            </div>

            <div className="professional-profile-projects">
              {projects.map((project, index) => (
                <article
                  className="professional-profile-project"
                  key={project.name}
                >
                  <span className="professional-project-number">
                    PROJECT 0{index + 1}
                  </span>

                  <h3>{project.name}</h3>

                  <span className="professional-project-tech">
                    {project.technology}
                  </span>

                  <p>{project.description}</p>
                </article>
              ))}
            </div>
          </section>

          {/* Resume */}
          <section className="professional-profile-section">
            <div className="professional-section-heading">
              <div>
                <span className="professional-eyebrow">
                  CAREER DOCUMENTS
                </span>

                <h2>Resume</h2>
                <p>Keep your latest resume ready for job applications.</p>
              </div>
            </div>

            <div className="professional-resume-panel">
              <div>
                <h3>Resume Management</h3>
                <p>
                  Resume upload functionality will be available in a future
                  update.
                </p>
              </div>

              <button type="button" disabled>
                Coming Soon
              </button>
            </div>
          </section>

        </main>
      </div>
    </div>
  );
}

export default Profile;
