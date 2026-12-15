import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import "../styles/IntroLoader.css";

/**
 * 🚀 INTRO SPLASH SCREEN
 * ---------------------------------------------------------
 * Shows the SocioSphere landing hero for 7 seconds,
 * then automatically transitions to the signup page.
 */

export default function IntroLoader() {
  const navigate = useNavigate();

  // 🕒 After 7 seconds, redirect to signup
  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/home", { replace: true });
    }, 7000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <motion.div
      className="intro-loader"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
    >
      <div className="intro-content">
        {/* ✨ Animated gradient logo text */}
        <motion.h1
          className="intro-title"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        >
          SocioSphere
        </motion.h1>

        {/* Sub tagline */}
        <motion.p
          className="intro-sub"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 1.5 }}
        >
          Connect. Collaborate. Create.
        </motion.p>

        {/* Faint background glow animation */}
        <div className="intro-glow" />
      </div>
    </motion.div>
  );
}
