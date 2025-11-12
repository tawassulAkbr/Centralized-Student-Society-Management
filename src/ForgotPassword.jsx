import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "./firebase"; // make sure firebase.js is in same folder or adjust path
import bgImage from "./assets/bg.jpg";
import "./Login.css"; // reuse same style

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      await sendPasswordResetEmail(auth, email);
      setMessage(`✅ Password reset link sent to ${email}`);
      setTimeout(() => navigate("/Login"), 3000); // redirect to login after 3s
    } catch (err) {
      console.error(err);
      if (err.code === "auth/user-not-found") {
        setError("❌ No user found with this email address.");
      } else if (err.code === "auth/invalid-email") {
        setError("⚠️ Invalid email format.");
      } else {
        setError("⚠️ Failed to send reset email. Try again.");
      }
    }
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

        {message && <p style={{ color: "limegreen", marginTop: "10px" }}>{message}</p>}
        {error && <p style={{ color: "red", marginTop: "10px" }}>{error}</p>}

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
