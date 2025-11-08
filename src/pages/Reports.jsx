import React from "react";
import { motion } from "framer-motion";
import { Bar, Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, ArcElement, BarElement, Tooltip, Legend } from "chart.js";
import Sidebar from "../components/HeadSidebar";
import Topbar from "../components/Topbar";
import "../styles/Reports.css";

// ✅ Chart.js registration
ChartJS.register(CategoryScale, LinearScale, ArcElement, BarElement, Tooltip, Legend);

/**
 * 📑 REPORTS & INSIGHTS PAGE — PRESIDENT / HEAD VIEW
 * ------------------------------------------------------------
 * Used for:
 *  - Viewing overall society performance
 *  - Exporting summary reports
 *  - Analyzing team distribution and engagement
 *
 * Includes:
 *  - KPI Cards
 *  - Participation Charts
 *  - Download Report mock button
 */

export default function Reports() {
  // 📊 Mock analytics data
  const activityData = {
    labels: ["Finance", "Event Planning", "Media", "Technical", "Marketing", "Outreach"],
    datasets: [
      {
        label: "Activity Index",
        data: [82, 94, 78, 88, 73, 85],
        backgroundColor: "rgba(106, 106, 255, 0.5)",
        borderColor: "#8a7aff",
        borderWidth: 2,
      },
    ],
  };

  const memberDistribution = {
    labels: ["Finance", "Event Planning", "Media", "Technical", "Marketing"],
    datasets: [
      {
        label: "Members per Team",
        data: [10, 14, 8, 12, 9],
        backgroundColor: [
          "#6a6aff",
          "#8a7aff",
          "#9fa9ff",
          "#7272ff",
          "#5a5aff",
        ],
        borderColor: "#0f0f18",
        borderWidth: 2,
      },
    ],
  };

  // 📂 Mock report download
  const handleDownload = () => {
    alert("📥 Report export feature coming soon!");
  };

  return (
    <div className="reports-wrapper">
      <Sidebar />
      <div className="reports-main">
        <Topbar />

        <motion.div
          className="reports-content"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* 🏷️ Header */}
          <section className="reports-header glassy">
            <h2>Society Performance Reports</h2>
            <p>
              Comprehensive insights into your society’s performance, team
              activity, and event impact — all centralized in{" "}
              <strong>SocioSphere</strong>.
            </p>
          </section>

          {/* 🧠 KPI Summary Cards */}
          <div className="report-cards">
            <motion.div className="report-card glassy" whileHover={{ scale: 1.05 }}>
              <h4>Total Members</h4>
              <p>52 Active Members</p>
            </motion.div>
            <motion.div className="report-card glassy" whileHover={{ scale: 1.05 }}>
              <h4>Events Conducted</h4>
              <p>18 Completed Events</p>
            </motion.div>
            <motion.div className="report-card glassy" whileHover={{ scale: 1.05 }}>
              <h4>Engagement Rate</h4>
              <p>87% Participation</p>
            </motion.div>
            <motion.div className="report-card glassy" whileHover={{ scale: 1.05 }}>
              <h4>Overall Growth</h4>
              <p>+12% This Semester</p>
            </motion.div>
          </div>

          {/* 📈 Charts Section */}
          <div className="reports-charts">
            <motion.div className="chart-box glassy" whileHover={{ scale: 1.02 }}>
              <h3>Team Activity Overview</h3>
              <Bar data={activityData} options={{ responsive: true, plugins: { legend: { labels: { color: "#fff" } } } }} />
            </motion.div>

            <motion.div className="chart-box glassy" whileHover={{ scale: 1.02 }}>
              <h3>Member Distribution</h3>
              <Doughnut data={memberDistribution} options={{ plugins: { legend: { labels: { color: "#fff" } } } }} />
            </motion.div>
          </div>

          {/* 📥 Download Section */}
          <motion.div className="download-section glassy" whileHover={{ scale: 1.02 }}>
            <h3>Export Your Report</h3>
            <p>
              Download performance summaries or share with your society
              stakeholders for insights and planning.
            </p>
            <button className="download-btn" onClick={handleDownload}>
              Download Report
            </button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
