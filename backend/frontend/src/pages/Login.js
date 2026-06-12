import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api";
import { setSession, isAuthenticated } from "../auth";
import { SHOW_DEMO_LOGIN } from "../config";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated()) navigate("/");
  }, [navigate]);

  const handleLogin = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await login(username, password);
      setSession({
        access: res.data.access,
        refresh: res.data.refresh,
        role: res.data.role || "staff",
      });
      navigate("/");
    } catch (err) {
      if (!err.response) {
        setError(
          "Cannot reach the API server. If this is the live demo, wait ~30s for the backend to wake up and try again."
        );
      } else if (err.response?.status === 401) {
        setError("Invalid username or password.");
      } else {
        setError("Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card premium-card">
        <div className="login-brand-row">
          <span className="login-logo-badge">RCA</span>
          <div>
            <h1>Welcome back</h1>
            <p className="login-kicker">Raja Club Athletic</p>
          </div>
        </div>

        <p className="login-tagline">First team command platform</p>

        {SHOW_DEMO_LOGIN && (
          <p className="login-demo-hint">
            Demo: president / president123 · director / director123 · staff /
            staff123 · coach / coach123
          </p>
        )}

        {error && <p className="login-error">{error}</p>}

        <div className="login-fields">
          <input
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            autoComplete="current-password"
          />
          <button
            type="button"
            className="login-submit"
            onClick={handleLogin}
            disabled={loading}
          >
            {loading ? "Signing in…" : "Sign in to platform"}
          </button>
        </div>

        <Link to="/welcome" className="login-back-link">
          ← Back to overview
        </Link>
      </div>
    </div>
  );
}

export default Login;
