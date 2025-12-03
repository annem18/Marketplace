import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert("Please enter both email and password.");
      return;
    }

    // Simulated login: accept any credentials
    const user = {
      email,
      name: email.split("@")[0],
      loggedAt: new Date().toISOString(),
    };

    // Save user in localStorage (persist if remember checked)
    if (remember) localStorage.setItem("user", JSON.stringify(user));
    else sessionStorage.setItem("user", JSON.stringify(user));

    // Redirect back to home or previous page
    navigate("/");
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Welcome back</h1>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>Email</label>
          <input
            type="email"
            value={email}
            placeholder="you@example.com"
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            placeholder="Enter password"
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <div className="auth-row">
            <label className="checkbox">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />{" "}
              Remember me
            </label>

            <Link to="/register" className="small-link">Create account</Link>
          </div>

          <button className="btn-red" type="submit">Log in</button>
        </form>
      </div>
    </div>
  );
}

export default Login;
