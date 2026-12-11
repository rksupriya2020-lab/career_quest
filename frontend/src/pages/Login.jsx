
import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import api from "../api/api";

function Login({ adminOnly = false }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [selectedRole, setSelectedRole] = useState("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const registrationMessage = location.state?.message;

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password.trim()) {
      setError("Please enter your email address and password.");
      return;
    }

    try {
      setLoading(true);

      const data = await api.post("/students/login", {
        email: normalizedEmail,
        password,
      });

      const user = data.student;
      const expectedRole = adminOnly ? "admin" : selectedRole;

      if (!user || !data.token) {
        throw new Error("Invalid login response. Please try again.");
      }

      if (user.role !== expectedRole) {
        setError(
          adminOnly
            ? "This account is not an administrator account."
            : "Please select the correct login type for your account."
        );
        return;
      }

      // Store authenticated user information
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      localStorage.removeItem("student");
      localStorage.removeItem("companyName");

      localStorage.setItem("token", data.token);
      localStorage.setItem("role", user.role);
      localStorage.setItem("student", JSON.stringify(user));

      if (user.companyName) {
        localStorage.setItem("companyName", user.companyName);
      }

      // Redirect according to account role
      if (user.role === "company") {
        navigate("/company/dashboard", { replace: true });
      } else if (user.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.logo}>CareerQuest</div>

        <h1 style={styles.heading}>
          {adminOnly ? "Administrator Login" : "Welcome Back!"}
        </h1>

        <p style={styles.subtitle}>
          {adminOnly
            ? "Sign in to manage the CareerQuest platform."
            : "Sign in to continue your career journey."}
        </p>

        {registrationMessage && (
          <div style={styles.success}>
            {registrationMessage}
          </div>
        )}

        {!adminOnly && (
          <>
            <label style={styles.label}>Select Account Type</label>

            <div style={styles.roleContainer}>
              <button
                type="button"
                onClick={() => {
                  setSelectedRole("student");
                  setError("");
                }}
                style={{
                  ...styles.roleButton,
                  ...(selectedRole === "student"
                    ? styles.activeRole
                    : {}),
                }}
              >
                🎓 Student
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedRole("company");
                  setError("");
                }}
                style={{
                  ...styles.roleButton,
                  ...(selectedRole === "company"
                    ? styles.activeRole
                    : {}),
                }}
              >
                🏢 Company Manager
              </button>
            </div>
          </>
        )}

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleLogin}>
          <label style={styles.label}>Email Address</label>

          <input
            style={styles.input}
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
            autoComplete="username"
            required
          />

          <label style={styles.label}>Password</label>

          <div style={styles.passwordContainer}>
            <input
              style={styles.passwordInput}
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              style={styles.passwordToggle}
              onClick={() => setShowPassword((previous) => !previous)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <button
            type="submit"
            style={{
              ...styles.button,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "not-allowed" : "pointer",
            }}
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {!adminOnly && (
          <>
            <p style={styles.footer}>
              Don't have an account?{" "}
              <Link
                to={`/register?role=${selectedRole}`}
                style={styles.link}
              >
                Create Account
              </Link>
            </p>

            <div style={styles.adminLinkContainer}>
              <Link to="/admin/login" style={styles.adminLink}>
                Administrator Login
              </Link>
            </div>
          </>
        )}

        {adminOnly && (
          <div style={styles.adminLinkContainer}>
            <Link to="/login" style={styles.adminLink}>
              Back to Student / Company Login
            </Link>
          </div>
        )}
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
    padding: "20px",
  },
  card: {
    width: "100%",
    maxWidth: "460px",
    background: "#ffffff",
    padding: "40px",
    borderRadius: "18px",
    boxShadow: "0 12px 40px rgba(30, 41, 59, 0.10)",
    boxSizing: "border-box",
  },
  logo: {
    color: "#4f46e5",
    fontSize: "27px",
    fontWeight: "800",
    marginBottom: "28px",
  },
  heading: {
    color: "#1e293b",
    fontSize: "29px",
    marginBottom: "10px",
  },
  subtitle: {
    color: "#64748b",
    marginBottom: "25px",
    lineHeight: "1.6",
  },
  label: {
    display: "block",
    color: "#334155",
    fontWeight: "600",
    marginBottom: "9px",
    marginTop: "18px",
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
    borderRadius: "9px",
    background: "#ffffff",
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
    padding: "13px",
    border: "1px solid #cbd5e1",
    borderRadius: "9px",
    fontSize: "15px",
    outline: "none",
  },
  passwordContainer: {
    display: "flex",
    alignItems: "center",
    border: "1px solid #cbd5e1",
    borderRadius: "9px",
    overflow: "hidden",
  },
  passwordInput: {
    flex: 1,
    minWidth: 0,
    padding: "13px",
    border: "none",
    outline: "none",
    fontSize: "15px",
  },
  passwordToggle: {
    border: "none",
    background: "#ffffff",
    color: "#4f46e5",
    fontWeight: "600",
    padding: "12px",
    cursor: "pointer",
  },
  button: {
    width: "100%",
    padding: "14px",
    marginTop: "25px",
    border: "none",
    borderRadius: "9px",
    background: "#4f46e5",
    color: "#ffffff",
    fontSize: "16px",
    fontWeight: "700",
  },
  error: {
    background: "#fee2e2",
    color: "#b91c1c",
    padding: "12px",
    borderRadius: "8px",
    marginBottom: "15px",
    fontSize: "14px",
  },
  success: {
    background: "#e9f8ef",
    color: "#23834c",
    padding: "12px",
    borderRadius: "8px",
    marginBottom: "15px",
    fontSize: "14px",
    lineHeight: "1.5",
  },
  footer: {
    textAlign: "center",
    marginTop: "25px",
    color: "#64748b",
    fontSize: "14px",
  },
  link: {
    color: "#4f46e5",
    fontWeight: "700",
    textDecoration: "none",
  },
  adminLinkContainer: {
    textAlign: "center",
    marginTop: "20px",
  },
  adminLink: {
    color: "#64748b",
    fontSize: "13px",
    fontWeight: "600",
    textDecoration: "none",
  },
};

export default Login;
