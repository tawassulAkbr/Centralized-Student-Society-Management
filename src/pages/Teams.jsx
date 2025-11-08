import React from "react";
import { motion } from "framer-motion";
import Sidebar from "../components/HeadSidebar";
import Topbar from "../components/Topbar";
import "../styles/Teams.css";

/**
 * 🧩 TEAMS MANAGEMENT PAGE — PRESIDENT VIEW
 * ------------------------------------------------------------
 * Displays all society teams with head, VC, and members info.
 * Features:
 *  - Glassmorphic cards per team
 *  - Smooth animations with Framer Motion
 *  - "Add Team" mock button (future: backend integration)
 */

export default function Teams() {
  // 🧠 Mock team data — replace with backend later
  const teams = [
    { name: "Finance", head: "Ayesha Khan", vc: "Bilal Ahmed", members: 8 },
    { name: "Event Planning", head: "Saad Malik", vc: "Hira Fatima", members: 10 },
    { name: "Media & Design", head: "Ali Raza", vc: "Maham Tariq", members: 6 },
    { name: "Technical", head: "Ahmed Zubair", vc: "Rimsha Noor", members: 5 },
    { name: "Marketing", head: "Sana Iqbal", vc: "Talha Rafay", members: 7 },
    { name: "Logistics", head: "Hassan Raza", vc: "Fatima Saleem", members: 4 },
    { name: "Sponsorship", head: "Zain Ali", vc: "Kiran Yousaf", members: 9 },
    { name: "Public Relations", head: "Taha Javed", vc: "Maryam Fayyaz", members: 5 },
  ];

  return (
    <div className="teams-wrapper">
      {/* 🧭 Sidebar & Topbar (persistent layout) */}
      <Sidebar />
      <div className="teams-main">
        <Topbar />

        {/* 🌟 Page Header */}
        <motion.div
          className="teams-content"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <header className="teams-header glassy">
            <h2>Society Teams Overview</h2>
            <p>
              Manage your society structure — assign heads, view member stats,
              and oversee collaboration within <strong>SocioSphere</strong>.
            </p>
            <button className="add-team-btn">+ Create New Team</button>
          </header>

          {/* 🧱 Teams Grid */}
          <div className="teams-grid">
            {teams.map((team, i) => (
              <motion.div
                key={i}
                className="team-card glassy"
                whileHover={{ scale: 1.03 }}
                transition={{ type: "spring", stiffness: 200 }}
              >
                <h3>{team.name}</h3>
                <div className="team-info">
                  <p><strong>Head:</strong> {team.head}</p>
                  <p><strong>Vice Head:</strong> {team.vc}</p>
                  <p><strong>Members:</strong> {team.members}</p>
                </div>
                <button className="view-btn">View Team</button>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
