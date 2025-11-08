import React, { useState } from "react";
import { motion } from "framer-motion";
import Sidebar from "../components/HeadSidebar";
import Topbar from "../components/Topbar";
import "../styles/TeamManagement.css";

/**
 * 👑 TEAM MANAGEMENT PAGE — PRESIDENT / HEAD VIEW
 * ------------------------------------------------------------
 * Allows society leaders to:
 *  - View all teams
 *  - Assign Heads, Vice Heads, and Officers
 *  - Add or remove team members
 * 
 * This is the organizational core for team structure management.
 */

export default function TeamManagement() {
  // 🧠 Mock team data (replace later with backend)
  const [teams, setTeams] = useState([
    {
      name: "Finance",
      head: "Ayesha Khan",
      viceHead: "Hassan Malik",
      officers: ["Sara Ali", "Bilal Ahmed", "Usman Tariq"],
    },
    {
      name: "Event Planning",
      head: "Hira Saeed",
      viceHead: "Ali Raza",
      officers: ["Kiran Bashir", "Faizan Javed"],
    },
    {
      name: "Media & Design",
      head: "Zoya Farooq",
      viceHead: "Hammad Ali",
      officers: ["Laiba Khan", "Rafay Khan"],
    },
    {
      name: "Technical",
      head: "Ahmed Saif",
      viceHead: "Mehak Iqbal",
      officers: ["Adeel Nawaz", "Hira Younas", "Ali Khan"],
    },
  ]);

  const [selectedTeam, setSelectedTeam] = useState(null);
  const [newOfficer, setNewOfficer] = useState("");

  // ➕ Add Officer
  const addOfficer = () => {
    if (!newOfficer.trim()) return;
    const updatedTeams = teams.map((team) =>
      team.name === selectedTeam.name
        ? { ...team, officers: [...team.officers, newOfficer] }
        : team
    );
    setTeams(updatedTeams);
    setNewOfficer("");
  };

  // ❌ Remove Officer
  const removeOfficer = (officer) => {
    const updatedTeams = teams.map((team) =>
      team.name === selectedTeam.name
        ? { ...team, officers: team.officers.filter((o) => o !== officer) }
        : team
    );
    setTeams(updatedTeams);
  };

  return (
    <div className="teammanagement-wrapper">
      <Sidebar />
      <div className="teammanagement-main">
        <Topbar />

        <motion.div
          className="teammanagement-content"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* 🏷️ Page Header */}
          <section className="team-header glassy">
            <h2>Team Management Panel</h2>
            <p>
              Manage your society’s organizational hierarchy and assign roles 
              effectively through <strong>SocioSphere</strong>.
            </p>
          </section>

          {/* 🧩 Team Selection Grid */}
          <div className="team-grid">
            {teams.map((team, i) => (
              <motion.div
                key={i}
                className={`team-card glassy ${
                  selectedTeam?.name === team.name ? "active" : ""
                }`}
                whileHover={{ scale: 1.03 }}
                onClick={() => setSelectedTeam(team)}
              >
                <h3>{team.name}</h3>
                <p>
                  <strong>Head:</strong> {team.head}
                </p>
                <p>
                  <strong>Vice Head:</strong> {team.viceHead}
                </p>
                <p>
                  <strong>Officers:</strong> {team.officers.length}
                </p>
              </motion.div>
            ))}
          </div>

          {/* 🧑‍💼 Team Details Section */}
          {selectedTeam && (
            <motion.section
              className="team-detail glassy"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <h3>{selectedTeam.name} Team</h3>
              <p>
                <strong>Head:</strong> {selectedTeam.head}
              </p>
              <p>
                <strong>Vice Head:</strong> {selectedTeam.viceHead}
              </p>

              <div className="officers-list">
                <h4>Officers:</h4>
                <ul>
                  {selectedTeam.officers.map((officer, idx) => (
                    <li key={idx}>
                      {officer}
                      <button
                        className="remove-btn"
                        onClick={() => removeOfficer(officer)}
                      >
                        ✖
                      </button>
                    </li>
                  ))}
                </ul>

                {/* ➕ Add Officer */}
                <div className="add-officer">
                  <input
                    type="text"
                    placeholder="Add new officer..."
                    value={newOfficer}
                    onChange={(e) => setNewOfficer(e.target.value)}
                  />
                  <button className="add-btn" onClick={addOfficer}>
                    Add
                  </button>
                </div>
              </div>
            </motion.section>
          )}
        </motion.div>
      </div>
    </div>
  );
}
