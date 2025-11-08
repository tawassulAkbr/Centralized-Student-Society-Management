import React, { useState } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import "../styles/ExploreCommunities.css";

/**
 * 🌐 EXPLORE COMMUNITIES PAGE — SocioSphere
 * -------------------------------------------------------------
 * Purpose:
 *  - Display all available societies on campus.
 *  - Allow students to browse, filter, and join societies.
 *  - Maintain consistent design with dashboard (dark gradient + glassmorphism).
 *
 * Notes:
 *  - Currently uses static demo data (replaceable later with API/Firebase).
 *  - Includes responsive grid + hover animations.
 */

export default function ExploreCommunities() {
  // 🔹 Example static society data
  const [societies] = useState([
    {
      id: 1,
      name: "FAST Adventure Club",
      desc: "For those who love hiking, exploration, and thrill.",
      image: "/src/assets/adventure.jpg",
      category: "Sports & Outdoors",
    },
    {
      id: 2,
      name: "FAST Dramatics Society",
      desc: "Bringing creativity to stage — acting, scripts, and direction.",
      image: "/src/assets/dramatics.jpg",
      category: "Arts & Culture",
    },
    {
      id: 3,
      name: "IEEE NUCES",
      desc: "Empowering innovation through engineering excellence.",
      image: "/src/assets/ieee.jpg",
      category: "Technical",
    },
    {
      id: 4,
      name: "FAST Media Club",
      desc: "Capturing memories and stories across the campus.",
      image: "/src/assets/media.jpg",
      category: "Media & Journalism",
    },
    {
      id: 5,
      name: "ACM NUCES",
      desc: "Where coding meets creativity. Official computer science chapter.",
      image: "/src/assets/acm.jpg",
      category: "Technical",
    },
  ]);

  return (
    <div className="explore-page-wrapper">
      {/* 🧭 Sidebar (fixed) */}
      <Sidebar />

      {/* 🌈 Main Section */}
      <div className="explore-main">
        <Topbar />

        {/* 📜 Scrollable Area */}
        <div className="explore-content">
          {/* 🏷️ Page Header */}
          <section className="explore-header glass-card">
            <h2>Explore Communities</h2>
            <p>
              Discover all societies on campus. Find your interests, connect with peers, and join
              exciting new initiatives.
            </p>

            {/* 🔍 Search Field */}
            <div className="search-bar">
              <input type="text" placeholder="Search societies..." />
              <button>🔍</button>
            </div>
          </section>

          {/* 🧩 Societies Grid */}
          <div className="society-grid">
            {societies.map((society) => (
              <div className="society-card glass-card" key={society.id}>
                {/* 🖼️ Image */}
                <img src={society.image} alt={society.name} className="society-img" />

                {/* 🧾 Info */}
                <div className="society-info">
                  <h3>{society.name}</h3>
                  <p className="category">{society.category}</p>
                  <p className="desc">{society.desc}</p>
                </div>

                {/* 🔘 Join Button */}
                <button className="join-btn">Join Society</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
