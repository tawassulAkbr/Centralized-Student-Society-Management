import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import bgImage from "./assets/bg.jpg";
import "./Login.css"; // reuse same style

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`Password reset link sent to ${email}`);
  };

  return (
    <div
      className="login-page"
      style={{
        backgroundImage: `url(${bgImage})`,
      }}
    >
      <div className="login-container">
        <h2 className="login-title">FORGOT PASSWORD</h2>

        <form onSubmit={handleSubmit} className="login-form">
          <label>Email:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button type="submit" className="login-btn">
            SEND RESET LINK
          </button>
        </form>

        <p className="signup-text">
          Remembered your password?{" "}
          <button className="signup-btn" onClick={() => navigate("/Login")}>
            LOGIN
          </button>
        </p>
      </div>
    </div>
  );
}
