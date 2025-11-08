import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import "../styles/LandingPage.css";
import heroImage from "../assets/hero-bg.jpg";

/**
 * 🌍 SOCIOSPHERE LANDING PAGE 2.0
 * ------------------------------------------------------------
 * Professional landing experience for visitors.
 * Includes:
 *  - Glass Navbar
 *  - Hero with parallax background
 *  - Animated feature reveals
 *  - Cinematic scroll fades
 */

export default function LandingPage() {
  const navigate = useNavigate();

  // Animation presets
  const fadeInUp = {
    hidden: { opacity: 0, y: 50 },
    show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } },
  };

  return (
    <div className="landing-page">
      {/* 🧭 Glass Navbar */}
      <nav className="landing-navbar">
        <h2 className="logo">SocioSphere</h2>
        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <button onClick={() => navigate("/login")} className="nav-btn">
            Login
          </button>
          <button onClick={() => navigate("/signup")} className="nav-btn signup">
            Sign Up
          </button>
        </div>
      </nav>

      {/* 🏠 Hero Section */}
      <section className="hero">
        <motion.div
          className="hero-content"
          variants={fadeInUp}
          initial="hidden"
          animate="show"
        >
          <h1>Connect. Collaborate. Create.</h1>
          <p>
            Discover your university’s societies, stay updated on events,
            and manage your community — all in one place.
          </p>

          <div className="hero-buttons">
            <motion.button
              onClick={() => navigate("/signup")}
              className="primary-btn"
              whileHover={{ scale: 1.05 }}
            >
              Get Started
            </motion.button>
            <motion.button
              onClick={() => navigate("/login")}
              className="secondary-btn"
              whileHover={{ scale: 1.05 }}
            >
              Learn More
            </motion.button>
          </div>
        </motion.div>
      </section>

      {/* 🌐 Features Section */}
      <section id="features" className="features-section">
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          Why Choose SocioSphere?
        </motion.h2>

        <div className="feature-grid">
          {[
            {
              title: "🎓 Join Societies",
              desc: "Explore and join student organizations that match your interests.",
            },
            {
              title: "📅 Attend Events",
              desc: "Stay informed about campus activities and upcoming events.",
            },
            {
              title: "🤝 Connect & Collaborate",
              desc: "Build a strong network of peers and leaders.",
            },
            {
              title: "⚙️ Simplify Management",
              desc: "Society heads can manage members, events, and announcements easily.",
            },
          ].map((item, idx) => (
            <motion.div
              key={idx}
              className="feature-card"
              variants={fadeInUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              whileHover={{ scale: 1.05 }}
            >
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 🧠 About Section */}
      <motion.section
        id="about"
        className="about-section"
        variants={fadeInUp}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
      >
        <h2>About SocioSphere</h2>
        <p>
          SocioSphere is built to unify student life — connecting clubs, societies, 
          and learners into one ecosystem. Designed by students for students, 
          it simplifies how you engage with your campus.
        </p>
      </motion.section>

      {/* 🚀 Call to Action */}
      <motion.section
        className="cta-section"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 1 }}
        viewport={{ once: true }}
      >
        <h2>Be part of something bigger. Start today.</h2>
        <button onClick={() => navigate("/signup")} className="cta-btn">
          Join Now
        </button>
      </motion.section>

      {/* ⚫ Footer */}
      <footer className="landing-footer">
        <p>© {new Date().getFullYear()} SocioSphere | Made for FAST NUCES Islamabad</p>
      </footer>
    </div>
  );
}
