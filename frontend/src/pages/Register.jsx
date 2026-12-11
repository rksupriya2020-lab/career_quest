
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    college: "",
    degree: "",
    graduationYear: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await api.post("/students/register", {
        ...formData,
        graduationYear: Number(formData.graduationYear),
      });

      localStorage.setItem("token", response.token);
      localStorage.setItem("student", JSON.stringify(response.student));

      navigate("/dashboard");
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
          Start building your professional career with us.
        </p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleRegister}>
          <label style={styles.label}>Full Name</label>
          <input
            style={styles.input}
            name="name"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <label style={styles.label}>Email Address</label>
          <input
            style={styles.input}
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label style={styles.label}>Password</label>
          <input
            style={styles.input}
            type="password"
            name="password"
            placeholder="Create a password"
            value={formData.password}
            onChange={handleChange}
            required
            minLength={6}
          />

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
            name="college"
            placeholder="Enter your college name"
            value={formData.college}
            onChange={handleChange}
          />

          <label style={styles.label}>Degree</label>
          <input
            style={styles.input}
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
          />

          <button
            type="submit"
            style={styles.button}
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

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
    maxWidth: "480px",
    background: "#fff",
    padding: "35px",
    borderRadius: "18px",
    boxShadow: "0 12px 40px rgba(30, 41, 59, 0.10)",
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
  input: {
    width: "100%",
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontSize: "14px",
    outline: "none",
  },
  button: {
    width: "100%",
    padding: "14px",
    marginTop: "25px",
    border: "none",
    borderRadius: "9px",
    background: "#4f46e5",
    color: "#fff",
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
