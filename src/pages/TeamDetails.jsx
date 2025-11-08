import React from "react";
import { motion } from "framer-motion";
import Sidebar from "../components/HeadSidebar";
import Topbar from "../components/Topbar";
import "../styles/TeamDetails.css";

/**
 * 🧭 TEAM DETAILS PAGE
 * ------------------------------------------------------------
 * Shows the structure and members of a specific society team.
 * Layout:
 *   - Head & Vice Head profile cards
 *   - Team members grid
 *   - Activity summary (future chart integration area)
 *
 * All built with:
 *   - Deep navy gradient
 *   - Glassmorphic elements
 *   - Framer Motion smooth animations
 */

export default function TeamDetails() {
  // 🧠 Mock team data (replace later with backend)
  const teamName = "Event Planning Team";
  const head = { name: "Saad Malik", role: "Team Head" };
  const viceHead = { name: "Hira Fatima", role: "Vice Head" };
  const members = [
    "Ahmed Khan", "Fatima Noor", "Bilal Ahmed", "Rimsha Tariq",
    "Ali Raza", "Sana Javed", "Hassan Iqbal", "Maryam Ahmed"
  ];

  return (
    <div className="teamdetails-wrapper">
      <Sidebar />
      <div className="teamdetails-main">
        <Topbar />

        <motion.div
          className="teamdetails-content"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          {/* 🏷️ Page Header */}
          <section className="teamdetails-header glassy">
            <h2>{teamName}</h2>
            <p>
              Manage team hierarchy, assign roles, and oversee members’
              performance and participation in <strong>SocioSphere</strong>.
            </p>
          </section>

          {/* 👑 Leadership Cards */}
          <div className="leaders-section">
            <motion.div
              className="leader-card glassy"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 200 }}
            >
              <img src="/src/assets/profile.png" alt="Head" />
              <h3>{head.name}</h3>
              <p>{head.role}</p>
            </motion.div>

            <motion.div
              className="leader-card glassy"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 200 }}
            >
              <img src="/src/assets/profile.png" alt="VC" />
              <h3>{viceHead.name}</h3>
              <p>{viceHead.role}</p>
            </motion.div>
          </div>

          {/* 👥 Members Section */}
          <section className="members-section glassy">
            <div className="members-header">
              <h3>Team Members</h3>
              <button className="add-member-btn">+ Add Member</button>
            </div>

            <div className="members-grid">
              {members.map((member, i) => (
                <motion.div
                  key={i}
                  className="member-card"
                  whileHover={{ scale: 1.03 }}
                >
                  <img src="/src/assets/profile.png" alt="Member" />
                  <p>{member}</p>
                  <button className="remove-btn">Remove</button>
                </motion.div>
              ))}
            </div>
          </section>

          {/* 📊 Team Stats Placeholder (for later use) */}
          <section className="team-activity glassy">
            <h3>Team Activity Overview</h3>
            <p>📈 Future chart or progress stats will appear here.</p>
          </section>
        </motion.div>
      </div>
    </div>
  );
}
