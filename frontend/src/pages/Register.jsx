
import { useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import api from "../api/api";

function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialRole =
    searchParams.get("role") === "company" ? "company" : "student";

  const [role, setRole] = useState(initialRole);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    college: "",
    degree: "",
    graduationYear: "",
    companyName: "",
    companyDescription: "",
    companyWebsite: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    setError("");
    navigate(`/register?role=${newRole}`, { replace: true });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();

    if (!name || !email || !formData.password) {
      setError("Please complete all required fields.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (role === "student") {
      const year = Number(formData.graduationYear);

      if (
        !formData.graduationYear ||
        !Number.isInteger(year) ||
        year < 2000 ||
        year > 2100
      ) {
        setError("Please enter a valid graduation year.");
        return;
      }

      const phone = formData.phone.trim();

      if (phone && !/^\+?[\d\s()-]{7,15}$/.test(phone)) {
        setError("Please enter a valid phone number.");
        return;
      }
    }

    if (role === "company") {
      if (!formData.companyName.trim()) {
        setError("Please enter your company name.");
        return;
      }

      const website = formData.companyWebsite.trim();

      if (website) {
        try {
          const parsedWebsite = new URL(website);

          if (
            parsedWebsite.protocol !== "http:" &&
            parsedWebsite.protocol !== "https:"
          ) {
            throw new Error();
          }
        } catch {
          setError("Please enter a valid company website URL.");
          return;
        }
      }
    }

    try {
      setLoading(true);

      const payload =
        role === "student"
          ? {
              name,
              email,
              password: formData.password,
              phone: formData.phone.trim(),
              college: formData.college.trim(),
              degree: formData.degree.trim(),
              graduationYear: Number(formData.graduationYear),
              role: "student",
            }
          : {
              name,
              email,
              password: formData.password,
              companyName: formData.companyName.trim(),
              companyDescription: formData.companyDescription.trim(),
              companyWebsite: formData.companyWebsite.trim(),
              role: "company",
            };

      const response = await api.post("/students/register", payload);

      if (role === "company") {
        // Clear an existing session only after successful registration.
        localStorage.removeItem("token");
        localStorage.removeItem("student");
        localStorage.removeItem("role");
        localStorage.removeItem("companyName");

        navigate("/login", {
          replace: true,
          state: {
            message:
              "Company registration submitted successfully! Please wait for administrator approval before logging in.",
          },
        });

        return;
      }

      if (!response.token || !response.student) {
        throw new Error(
          "Registration succeeded, but login details were not returned."
        );
      }

      // Save the new student session after successful registration.
      localStorage.removeItem("token");
      localStorage.removeItem("student");
      localStorage.removeItem("role");
      localStorage.removeItem("companyName");

      localStorage.setItem("token", response.token);
      localStorage.setItem("role", response.student.role);
      localStorage.setItem("student", JSON.stringify(response.student));

      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.logo}>CareerQuest</h1>

        <h2 style={styles.heading}>Create Your Account</h2>

        <p style={styles.subtitle}>
          Join CareerQuest and take the next step in your professional journey.
        </p>

        <label style={styles.label}>Register As</label>

        <div style={styles.roleContainer}>
          <button
            type="button"
            onClick={() => handleRoleChange("student")}
            style={{
              ...styles.roleButton,
              ...(role === "student" ? styles.activeRole : {}),
            }}
          >
            🎓 Student
          </button>

          <button
            type="button"
            onClick={() => handleRoleChange("company")}
            style={{
              ...styles.roleButton,
              ...(role === "company" ? styles.activeRole : {}),
            }}
          >
            🏢 Company Manager
          </button>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleRegister}>
          <label style={styles.label}>
            {role === "student" ? "Full Name" : "Manager Full Name"}
          </label>

          <input
            style={styles.input}
            type="text"
            name="name"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={handleChange}
            autoComplete="name"
            required
          />

          {role === "company" && (
            <>
              <label style={styles.label}>Company Name</label>

              <input
                style={styles.input}
                type="text"
                name="companyName"
                placeholder="Enter company name"
                value={formData.companyName}
                onChange={handleChange}
                required
              />
            </>
          )}

          <label style={styles.label}>
            {role === "student" ? "Email Address" : "Official Company Email"}
          </label>

          <input
            style={styles.input}
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />

          <label style={styles.label}>Password</label>

          <div style={styles.passwordContainer}>
            <input
              style={styles.passwordInput}
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="new-password"
              required
              minLength={6}
            />

            <button
              type="button"
              style={styles.passwordToggle}
              onClick={() => setShowPassword((previous) => !previous)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          {role === "student" ? (
            <>
              <label style={styles.label}>Phone Number</label>

              <input
                style={styles.input}
                type="tel"
                name="phone"
                placeholder="Enter phone number"
                value={formData.phone}
                onChange={handleChange}
              />

              <label style={styles.label}>College</label>

              <input
                style={styles.input}
                type="text"
                name="college"
                placeholder="Enter your college name"
                value={formData.college}
                onChange={handleChange}
              />

              <label style={styles.label}>Degree</label>

              <input
                style={styles.input}
                type="text"
                name="degree"
                placeholder="Example: B.E. EEE"
                value={formData.degree}
                onChange={handleChange}
              />

              <label style={styles.label}>Graduation Year</label>

              <input
                style={styles.input}
                type="number"
                name="graduationYear"
                placeholder="Example: 2027"
                value={formData.graduationYear}
                onChange={handleChange}
                min="2000"
                max="2100"
                required
              />
            </>
          ) : (
            <>
              <label style={styles.label}>Company Description</label>

              <textarea
                style={styles.textarea}
                name="companyDescription"
                placeholder="Briefly describe your company"
                value={formData.companyDescription}
                onChange={handleChange}
                rows={4}
              />

              <label style={styles.label}>Company Website</label>

              <input
                style={styles.input}
                type="url"
                name="companyWebsite"
                placeholder="https://www.example.com"
                value={formData.companyWebsite}
                onChange={handleChange}
              />
            </>
          )}

          <button
            type="submit"
            style={{
              ...styles.button,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "not-allowed" : "pointer",
            }}
            disabled={loading}
          >
            {loading
              ? "Creating Account..."
              : role === "student"
              ? "Create Student Account"
              : "Submit Company Registration"}
          </button>
        </form>

        {role === "company" && (
          <p style={styles.notice}>
            Your company account will be activated after administrator approval.
          </p>
        )}

        <p style={styles.footer}>
          Already have an account?{" "}
          <Link to="/login" style={styles.link}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg, #eef2ff, #f8fafc)",
    padding: "25px",
  },
  card: {
    width: "100%",
    maxWidth: "500px",
    background: "#fff",
    padding: "35px",
    borderRadius: "18px",
    boxShadow: "0 12px 40px rgba(30, 41, 59, 0.10)",
    boxSizing: "border-box",
  },
  logo: {
    color: "#4f46e5",
    fontSize: "26px",
    fontWeight: "800",
    marginBottom: "22px",
  },
  heading: {
    color: "#1e293b",
    fontSize: "25px",
    marginBottom: "8px",
  },
  subtitle: {
    color: "#64748b",
    marginBottom: "22px",
    lineHeight: "1.5",
  },
  label: {
    display: "block",
    color: "#334155",
    fontWeight: "600",
    marginTop: "15px",
    marginBottom: "7px",
  },
  roleContainer: {
    display: "flex",
    gap: "10px",
    marginBottom: "20px",
  },
  roleButton: {
    flex: 1,
    padding: "13px 8px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#fff",
    color: "#475569",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
  },
  activeRole: {
    background: "#eef2ff",
    color: "#4f46e5",
    border: "2px solid #4f46e5",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontSize: "14px",
    outline: "none",
  },
  passwordContainer: {
    display: "flex",
    alignItems: "center",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    overflow: "hidden",
  },
  passwordInput: {
    flex: 1,
    minWidth: 0,
    padding: "12px",
    border: "none",
    outline: "none",
    fontSize: "14px",
  },
  passwordToggle: {
    border: "none",
    background: "#fff",
    color: "#4f46e5",
    fontWeight: "600",
    padding: "12px",
    cursor: "pointer",
  },
  textarea: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontSize: "14px",
    resize: "vertical",
    fontFamily: "inherit",
  },
  button: {
    width: "100%",
    padding: "14px",
    marginTop: "25px",
    border: "none",
    borderRadius: "9px",
    background: "#4f46e5",
    color: "#fff",
    fontSize: "15px",
    fontWeight: "700",
  },
  error: {
    background: "#fee2e2",
    color: "#b91c1c",
    padding: "12px",
    borderRadius: "8px",
    marginBottom: "15px",
  },
  notice: {
    background: "#eff6ff",
    color: "#1d4ed8",
    padding: "12px",
    borderRadius: "8px",
    marginTop: "15px",
    fontSize: "13px",
    lineHeight: "1.5",
  },
  footer: {
    textAlign: "center",
    marginTop: "22px",
    color: "#64748b",
  },
  link: {
    color: "#4f46e5",
    fontWeight: "700",
    textDecoration: "none",
  },
};

export default Register;
