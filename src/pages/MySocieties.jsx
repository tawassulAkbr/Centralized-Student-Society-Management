import React, { useState } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import "../styles/MySocieties.css";

/**
 * 🧑‍🤝‍🧑 MY SOCIETIES PAGE — SocioSphere
 * ------------------------------------------------------------
 * Purpose:
 *  - Display all societies the student is involved with.
 *  - Each society card dynamically shows its current status:
 *      🟢 Joined → Manage / Leave buttons
 *      🟡 Pending → Cancel option
 *
 *  - Fully glassmorphic design consistent with other pages.
 */

export default function MySocieties() {
  // 🔹 Sample user society data (replaceable with API/Firebase later)
  const [mySocieties, setMySocieties] = useState([
    {
      id: 1,
      name: "FAST Media Club",
      desc: "Capturing stories and memories of FAST campus life.",
      status: "Joined",
      image: "/src/assets/media.jpg",
    },
    {
      id: 2,
      name: "IEEE NUCES",
      desc: "Empowering students through technology and innovation.",
      status: "Pending",
      image: "/src/assets/ieee.jpg",
    },
    {
      id: 3,
      name: "FAST Adventure Club",
      desc: "Trekking, hiking, and pushing physical limits.",
      status: "Joined",
      image: "/src/assets/adventure.jpg",
    },
  ]);

  // 🧠 Event Handlers
  const handleLeave = (id) => {
    setMySocieties((prev) =>
      prev.map((soc) =>
        soc.id === id ? { ...soc, status: "Left" } : soc
      )
    );
    alert("You’ve successfully left the society.");
  };

  const handleCancel = (id) => {
    setMySocieties((prev) =>
      prev.filter((soc) => soc.id !== id)
    );
    alert("Your join request has been cancelled.");
  };

  const handleManage = (society) => {
    alert(`Managing ${society.name} (this will link to the society dashboard later).`);
  };

  return (
    <div className="mysocieties-wrapper">
      {/* 🧭 Sidebar */}
      <Sidebar />

      {/* 🌈 Main Area */}
      <div className="mysocieties-main">
        <Topbar />

        {/* 📜 Content */}
        <div className="mysocieties-content">
          {/* 🏷️ Header */}
          <section className="mysocieties-header glass-card">
            <h2>My Societies</h2>
            <p>
              Here are the societies you’ve joined or applied for. Manage your memberships easily.
            </p>
          </section>

          {/* 🧩 Society Cards */}
          <div className="mysociety-grid">
            {mySocieties.map((society) => (
              <div className="mysociety-card glass-card" key={society.id}>
                {/* 🖼️ Image */}
                <img src={society.image} alt={society.name} className="mysociety-img" />

                {/* 🧾 Info */}
                <div className="mysociety-info">
                  <h3>{society.name}</h3>
                  <p>{society.desc}</p>

                  {/* 🔖 Status Badge */}
                  <span
                    className={`status-badge ${
                      society.status === "Joined"
                        ? "joined"
                        : society.status === "Pending"
                        ? "pending"
                        : "left"
                    }`}
                  >
                    {society.status}
                  </span>
                </div>

                {/* 🔘 Dynamic Actions */}
                <div className="mysociety-actions">
                  {society.status === "Joined" && (
                    <>
                      <button
                        className="manage-btn"
                        onClick={() => handleManage(society)}
                      >
                        Manage
                      </button>
                      <button
                        className="leave-btn"
                        onClick={() => handleLeave(society.id)}
                      >
                        Leave
                      </button>
                    </>
                  )}

                  {society.status === "Pending" && (
                    <button
                      className="cancel-btn"
                      onClick={() => handleCancel(society.id)}
                    >
                      Cancel Request
                    </button>
                  )}

                  {society.status === "Left" && (
                    <button className="disabled-btn" disabled>
                      Left Society
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
