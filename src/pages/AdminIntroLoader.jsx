import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import "../styles/AdminIntroLoader.css";

/**
 * 💠 ADMIN INTRO LOADER
 * ------------------------------------------------------------
 * A cinematic loading screen for SocioSphere (President / Head view).
 * Displays a glowing animated brand logo with pulse and motion
 * before entering the main admin dashboard.
 */

export default function AdminIntroLoader() {
  const navigate = useNavigate();

  // ⏳ Redirect after animation completes
  useEffect(() => {
    const timer = setTimeout(() => navigate("/team-analytics"), 4000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="intro-loader">
      {/* 🌌 Background Gradient Animation */}
      <motion.div
        className="intro-bg"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      />

      {/* 💎 Glowing Logo */}
      <motion.h1
        className="intro-logo"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      >
        SocioSphere
      </motion.h1>

      {/* 🌐 Rotating Circles */}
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

      {/* ✨ Tagline */}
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
