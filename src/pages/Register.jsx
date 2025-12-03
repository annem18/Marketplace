import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Login.css"; // reuse same styles

function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      alert("Please fill all fields.");
      return;
    }

    // Simulated registration: store user locally
    const user = {
      name,
      email,
      registeredAt: new Date().toISOString(),
    };

    localStorage.setItem("user", JSON.stringify(user));

    alert("Registration simulated — you are now logged in.");
    navigate("/");
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Create account</h1>

        <form onSubmit={handleRegister} className="auth-form">
          <label>Name</label>
          <input
            type="text"
            value={name}
            placeholder="Your name"
            onChange={(e) => setName(e.target.value)}
            required
          />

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
            placeholder="Create a password"
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <div className="auth-row">
            <Link to="/login" className="small-link">Already have an account?</Link>
          </div>

          <button className="btn-red" type="submit">Create Account</button>
        </form>
      </div>
    </div>
  );
}

export default Register;
