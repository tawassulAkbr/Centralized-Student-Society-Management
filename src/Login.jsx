import React, { useState } from "react";
import "./Login.css";
import bgImage from "./assets/bg.jpg";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`Welcome back, ${formData.email}!`);
  };

  return (
    <div
      className="login-page"
      style={{
        backgroundImage: `url(${bgImage})`,
      }}
    >
      <div className="login-container">
        <h2 className="login-title">LOGIN</h2>

        <form onSubmit={handleSubmit} className="login-form">
          <label>Email:</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label>Password:</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <button
  type="button"
  className="forget-btn"
  onClick={() => navigate("/forgot-password")}
>
  Forget Password?
</button>


          <button type="submit" className="login-btn">
            LOGIN
          </button>
        </form>

        <p className="signup-text">
          DON’T HAVE AN ACCOUNT?
          <button
            className="signup-btn"
            onClick={() => navigate("/signup")}
          >
            SIGN UP
          </button>
        </p>
      </div>
    </div>
  );
}
