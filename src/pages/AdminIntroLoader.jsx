import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import "../styles/AdminIntroLoader.css";

export default function AdminIntroLoader() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [authenticated, setAuthenticated] = useState(false);

  const SECURITY_PASSWORD = "admin123"; // Change to your desired password

  // ⏳ Show loader for 4 seconds
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  // Handle password submission
  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (password === SECURITY_PASSWORD) {
      setError("");
      setAuthenticated(true);
      navigate("/team-analytics"); // Redirect after successful entry
    } else {
      setError("Incorrect password!");
    }
  };

  if (loading) {
    return (
      <div className="intro-loader">
        <motion.div
          className="intro-bg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
        />
        <motion.h1
          className="intro-logo"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        >
          SocioSphere
        </motion.h1>
        <motion.div
          className="intro-circle outer"
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="intro-circle inner"
          animate={{ rotate: -360 }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        />
        <motion.p
          className="intro-tagline"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 1 }}
        >
          Empowering Communities. Elevating Leadership.
        </motion.p>
      </div>
    );
  }

  // Show password entry form after loader
  if (!authenticated) {
    return (
      <div className="intro-loader">
        <div className="gate-box">
          <h2>Enter Admin Security Password</h2>
          <input
            type="password"
            placeholder="Security Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button onClick={handlePasswordSubmit}>Submit</button>
          {error && <p className="error">{error}</p>}
        </div>
      </div>
    );
  }

  return null; // This is optional, because after authentication, the navigate() will redirect
}
