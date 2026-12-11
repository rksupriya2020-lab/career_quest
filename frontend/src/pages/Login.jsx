
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);


const handleLogin = async (e) => {
  console.log("LOGIN FUNCTION STARTED");
  e.preventDefault();
  setError("");

  try {
    setLoading(true);

    const data = await api.post("/students/login", {
      email,
      password,
    });

    const user = data.student;

    localStorage.removeItem("companyName");

    localStorage.setItem("token", data.token);
    localStorage.setItem("role", user.role);
    localStorage.setItem("student", JSON.stringify(user));

    if (user.companyName) {
      localStorage.setItem("companyName", user.companyName);
    }

    if (user.role === "company") {
      navigate("/company/dashboard");
    } else if (user.role === "admin") {
      navigate("/admin/dashboard");
    } else {
      navigate("/dashboard");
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

        <h1 style={styles.heading}>Welcome Back!</h1>
        <p style={styles.subtitle}>
          Sign in to continue your career journey.
        </p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleLogin}>
          <label style={styles.label}>Email Address</label>
          <input
            style={styles.input}
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label style={styles.label}>Password</label>
          <input
            style={styles.input}
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            style={styles.button}
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p style={styles.footer}>
          Don't have an account?{" "}
          <Link to="/register" style={styles.link}>
            Create Account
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
    padding: "20px",
  },
  card: {
    width: "100%",
    maxWidth: "430px",
    background: "#ffffff",
    padding: "40px",
    borderRadius: "18px",
    boxShadow: "0 12px 40px rgba(30, 41, 59, 0.10)",
  },
  logo: {
    color: "#4f46e5",
    fontSize: "25px",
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
    marginBottom: "28px",
    lineHeight: "1.6",
  },
  label: {
    display: "block",
    color: "#334155",
    fontWeight: "600",
    marginBottom: "8px",
    marginTop: "18px",
  },
  input: {
    width: "100%",
    padding: "13px",
    border: "1px solid #cbd5e1",
    borderRadius: "9px",
    fontSize: "15px",
    outline: "none",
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
    cursor: "pointer",
  },
  error: {
    background: "#fee2e2",
    color: "#b91c1c",
    padding: "12px",
    borderRadius: "8px",
    marginBottom: "15px",
    fontSize: "14px",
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
};

export default Login;
