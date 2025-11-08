import React from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import "../styles/CommunitiesPage.css"; // ✅ Import the CSS here

export default function CommunitiesPage() {
  return (
    <div className="dashboard-wrapper">
      <Sidebar />
      <div className="dashboard-main">
        <Topbar />
        <div className="dashboard-content">
          <h2 className="page-title">Communities</h2>
          <p className="page-subtitle">
            Discover and join active societies across campus.
          </p>

          <div className="community-grid">
            {/* Example cards */}
            {[
              { name: "Marketing", members: 32 },
              { name: "UI/UX", members: 25 },
              { name: "Creative", members: 12 },
              { name: "Success Story", members: 35 },
            ].map((c, i) => (
              <div className="community-card glass-card" key={i}>
                <img
                  src="/src/assets/bg.jpg"
                  alt={c.name}
                  className="community-img"
                />
                <div className="community-info">
                  <h3>{c.name}</h3>
                  <p>{c.members} members</p>
                </div>
                <button className="join-btn">Join Community</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
