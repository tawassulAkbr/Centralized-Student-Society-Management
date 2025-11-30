import React from "react";
import { motion } from "framer-motion";
import Sidebar from "../components/Sidebar"; // 👈 UPDATED IMPORT
import Topbar from "../components/Topbar";
import "../styles/TeamDetails.css";

export default function TeamDetails() {
  const teamName = "Event Planning Team";
  const head = { name: "Saad Malik", role: "Team Head" };
  const viceHead = { name: "Hira Fatima", role: "Vice Head" };
  const members = [
    "Ahmed Khan", "Fatima Noor", "Bilal Ahmed", "Rimsha Tariq",
    "Ali Raza", "Sana Javed", "Hassan Iqbal", "Maryam Ahmed"
  ];

  return (
    <div className="dashboard-wrapper"> {/* 👈 UPDATED CLASS */}
      <Sidebar />
      <div className="dashboard-main"> {/* 👈 UPDATED CLASS */}
        <Topbar />

        <motion.div
          className="dashboard-content"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Header */}
          <div className="team-details-header glass-card">
            <h2>{teamName}</h2>
            <p>Structure & Members Overview</p>
          </div>

          {/* Leadership Section */}
          <div className="leadership-section" style={{ display: 'flex', gap: '20px', margin: '20px 0' }}>
            <motion.div
              className="leader-card glass-card"
              whileHover={{ scale: 1.05 }}
              style={{ flex: 1, textAlign: 'center' }}
            >
              <div style={{ width: '80px', height: '80px', background: '#444', borderRadius: '50%', margin: '0 auto 10px' }}></div>
              <h3>{head.name}</h3>
              <p style={{ color: '#6a6aff' }}>{head.role}</p>
            </motion.div>

            <motion.div
              className="leader-card glass-card"
              whileHover={{ scale: 1.05 }}
              style={{ flex: 1, textAlign: 'center' }}
            >
              <div style={{ width: '80px', height: '80px', background: '#444', borderRadius: '50%', margin: '0 auto 10px' }}></div>
              <h3>{viceHead.name}</h3>
              <p style={{ color: '#6a6aff' }}>{viceHead.role}</p>
            </motion.div>
          </div>

          {/* Members Section */}
          <section className="members-section glass-card">
            <div className="members-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <h3>Team Members</h3>
              <button className="view-btn">+ Add Member</button>
            </div>

            <div className="members-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '15px' }}>
              {members.map((member, i) => (
                <motion.div
                  key={i}
                  className="member-card glass-card"
                  whileHover={{ scale: 1.03 }}
                  style={{ textAlign: 'center', padding: '10px' }}
                >
                  <div style={{ width: '50px', height: '50px', background: '#555', borderRadius: '50%', margin: '0 auto 5px' }}></div>
                  <p>{member}</p>
                </motion.div>
              ))}
            </div>
          </section>
        </motion.div>
      </div>
    </div>
  );
}