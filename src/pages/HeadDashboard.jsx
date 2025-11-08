import React from "react";
import { motion } from "framer-motion";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

import Sidebar from "../components/HeadSidebar";
import Topbar from "../components/Topbar";
import "../styles/HeadDashboard.css";

// 🧠 Chart.js setup
ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

export default function HeadDashboard() {
  /**
   * 📊 Mock data — temporary for UI visualization.
   * Replace with backend API data when ready.
   */
  const teamData = {
    Finance: 8,
    "Event Planning": 10,
    Media: 6,
    Technical: 5,
    Marketing: 7,
    Logistics: 4,
    Sponsorship: 9,
    "Public Relations": 5,
  };

  const eventStats = [4, 6, 2, 5, 7, 3, 8]; // events per month (mock)
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];

  // 🎨 Chart Configurations
  const barChartData = {
    labels: months,
    datasets: [
      {
        label: "Events Held",
        data: eventStats,
        backgroundColor: "rgba(106, 106, 255, 0.4)",
        borderColor: "#6a6aff",
        borderWidth: 2,
        borderRadius: 6,
        hoverBackgroundColor: "rgba(106, 106, 255, 0.6)",
      },
    ],
  };

  const doughnutData = {
    labels: Object.keys(teamData),
    datasets: [
      {
        data: Object.values(teamData),
        backgroundColor: [
          "rgba(106,106,255,0.7)",
          "rgba(138,122,255,0.7)",
          "rgba(90,150,255,0.7)",
          "rgba(130,170,255,0.6)",
          "rgba(180,130,255,0.6)",
          "rgba(100,100,255,0.6)",
          "rgba(160,120,255,0.7)",
          "rgba(190,160,255,0.7)",
        ],
        borderColor: "#0f0f20",
        borderWidth: 2,
        hoverOffset: 10,
      },
    ],
  };

  return (
    <div className="head-dashboard-wrapper">
      {/* 🧭 Sidebar (fixed left) */}
      <Sidebar />

      {/* 🌈 Main Dashboard Area */}
      <div className="head-dashboard-main">
        <Topbar />

        {/* 🌟 Smooth fade-in transition for the main content */}
        <motion.div
          className="head-dashboard-content"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          {/* 🏷️ Header Section */}
          <section className="header-section glassy">
            <h2>Society Management Overview</h2>
            <p>
              Welcome, <strong>President</strong> 👑 — here’s your society’s live status,
              upcoming events, and team performance.
            </p>
          </section>

          {/* 🧮 KPI Summary Cards */}
          <div className="kpi-cards">
            {[
              { title: "Total Teams", value: "8" },
              { title: "Total Members", value: "54" },
              { title: "Active Events", value: "3" },
              { title: "Pending Requests", value: "2" },
            ].map((card, i) => (
              <motion.div
                key={i}
                className="kpi-card glassy"
                whileHover={{ scale: 1.04 }}
                transition={{ type: "spring", stiffness: 200 }}
              >
                <h3>{card.value}</h3>
                <p>{card.title}</p>
              </motion.div>
            ))}
          </div>

          {/* 📊 Charts Section */}
          <div className="charts-grid">
            <motion.div
              className="chart-card glassy"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h3>📅 Events Held per Month</h3>
              <Bar data={barChartData} />
            </motion.div>

            <motion.div
              className="chart-card glassy"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h3>👥 Members by Team</h3>
              <Doughnut data={doughnutData} />
            </motion.div>
          </div>

          {/* 📣 Announcements + Events Section */}
          <div className="bottom-section">
            <motion.div
              className="announcement-card glassy"
              whileHover={{ scale: 1.02 }}
            >
              <h3>📣 Recent Announcements</h3>
              <ul>
                <li>🎭 Drama Night postponed to 12th Nov</li>
                <li>💡 New members recruitment drive next week</li>
              </ul>
            </motion.div>

            <motion.div
              className="upcoming-card glassy"
              whileHover={{ scale: 1.02 }}
            >
              <h3>🎯 Upcoming Event</h3>
              <p>
                <strong>IEEE Tech Symposium</strong> — 3rd Nov <br />
                📍 FAST NUCES Auditorium
              </p>
              <button className="manage-btn">Manage Event</button>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
