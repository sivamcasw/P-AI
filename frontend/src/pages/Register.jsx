import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import client from "../api/client";
import logo from "../assets/logo.png";
import logoWhite from "../assets/logo-white.png";
import ThemeToggle from "../components/ThemeToggle";
import { useTheme } from "../theme/ThemeContext";

export default function Register() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [form, setForm] = useState({
    username: "",
    password: "",
    confirm_password: "",
    email: "",
    phone_number: "",
    role_name: "User",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm_password) {
      setError("Passwords do not match");
      return;
    }
    try {
      await client.post("/auth/register", form);
      setSuccess(true);
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(err.response?.data?.detail || "Registration failed");
    }
  }

  return (
    <div className="auth-page">
      <header className="auth-header">
        <ThemeToggle />
      </header>
      <div className="auth-card">
        <img src={theme === "dark" ? logoWhite : logo} alt="P-AI Academy" className="auth-logo" />
        <h1>Create your account</h1>

        {success && <p className="success">Registered successfully! Redirecting to login...</p>}
        {error && <p className="error">{error}</p>}

        <form onSubmit={handleSubmit}>
          <label>Username</label>
          <input name="username" value={form.username} onChange={handleChange} required />

          <label>Email</label>
          <input type="email" name="email" value={form.email} onChange={handleChange} required />

          <label>Phone Number</label>
          <input name="phone_number" value={form.phone_number} onChange={handleChange} />

          <label>Password</label>
          <input type="password" name="password" value={form.password} onChange={handleChange} required />

          <label>Confirm Password</label>
          <input
            type="password"
            name="confirm_password"
            value={form.confirm_password}
            onChange={handleChange}
            required
          />

          <button type="submit">Register</button>
        </form>

        <p>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}
