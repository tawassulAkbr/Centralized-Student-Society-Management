

import React from "react";
import { motion } from "framer-motion";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import "../styles/StudentDashboard.css";

/**
 * 🧭 SOCIOSPHERE — STUDENT DASHBOARD
 * ------------------------------------------------------------------
 * This acts as the student's personal control center.
 * Layout: Two-column professional dashboard.
 * Design: Glassmorphic cards on a dark gradient base.
 * Animations: Smooth fade-ins, soft hover glow, and motion slide-ins.
 * ------------------------------------------------------------------
 */

export default function StudentDashboard() {
  return (
    <div className="dashboard-wrapper">
      {/* 🧭 Persistent Sidebar */}
      <Sidebar />

      {/* 🌈 Main Area */}
      <div className="dashboard-main">
        {/* 🧊 Top Navigation */}
        <Topbar />

        {/* 🌟 Dashboard Content */}
        <motion.div
          className="dashboard-content"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          {/* 🏷️ Header */}
          <section className="dashboard-header glass-card">
            <h2>Welcome Back, <span className="highlight">Student 👋</span></h2>
            <p>
              Here’s what’s happening in your <strong>SocioSphere</strong> — your connected
              community space.
            </p>
          </section>

          {/* ⚙️ Dashboard Two-Column Layout */}
          <div className="dashboard-columns">
            {/* 🔹 Left Column - Overview Cards */}
            <div className="left-column">
              {/* My Societies */}
              <motion.div
                className="widget glass-card gradient-border"
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 180 }}
              >
                <h3>🏛️ My Societies</h3>
                <ul>
                  <li>FAST Dramatics Society 🎭</li>
                  <li>IEEE NUCES ⚡</li>
                  <li>FAST Media Club 📸</li>
                </ul>
                <button className="view-btn">View All</button>
              </motion.div>

              {/* Quick Stats */}
              <motion.div
                className="widget glass-card gradient-border"
                whileHover={{ scale: 1.02 }}
              >
                <h3>📊 My Summary</h3>
                <ul>
                  <li><strong>Joined:</strong> 3 Societies</li>
                  <li><strong>Pending:</strong> 1 Request</li>
                  <li><strong>Events Attending:</strong> 2</li>
                </ul>
                <button className="view-btn">View Stats</button>
              </motion.div>

              {/* Motivational Quote */}
              <motion.div
                className="quote-card glass-card"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <h4>“Community is the heartbeat of creativity.”</h4>
                <p>— SocioSphere</p>
              </motion.div>
            </div>

            {/* 🔹 Right Column - Dynamic Feed */}
            <div className="right-column">
              {/* Events Section */}
              <motion.div
                className="widget glass-card gradient-border"
                whileHover={{ scale: 1.02 }}
              >
                <h3>🎫 Upcoming Events</h3>
                <ul>
                  <li>📅 IEEE Tech Symposium — 3rd Nov</li>
                  <li>🎭 Drama Night — 12th Nov</li>
                </ul>
                <button className="view-btn">See Events</button>
              </motion.div>

              {/* Announcements Section */}
              <motion.div
                className="widget glass-card gradient-border"
                whileHover={{ scale: 1.02 }}
              >
                <h3>📢 Announcements</h3>
                <p>
                  📰 Photography contest ends this Friday!<br />
                  📣 Media Club Orientation next week!
                </p>
                <button className="view-btn">View All</button>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

    
