import React from "react";
import { motion } from "framer-motion";
import { Bar, Line } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, BarElement, LineElement, Tooltip, Legend } from "chart.js";
import Sidebar from "../components/HeadSidebar";
import Topbar from "../components/Topbar";
import "../styles/TeamAnalytics.css";

// ✅ Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, PointElement, BarElement, LineElement, Tooltip, Legend);

/**
 * 📊 TEAM ANALYTICS PAGE — PRESIDENT / HEAD VIEW
 * ------------------------------------------------------------
 * Visual dashboard showing:
 *  - Team-wise performance comparisons
 *  - Event participation rates
 *  - Key statistics cards
 *  - Glassmorphic animated layout
 */

export default function TeamAnalytics() {
  // 🔹 Mock Data (replace later with backend)
  const eventData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        label: "Event Participation (%)",
        data: [65, 72, 80, 78, 84, 90],
        backgroundColor: "rgba(106, 106, 255, 0.5)",
        borderColor: "#8a7aff",
        borderWidth: 2,
      },
    ],
  };

  const performanceData = {
    labels: ["Finance", "Media", "Event", "Marketing", "Tech", "Logistics", "Outreach", "Public Relations"],
    datasets: [
      {
        label: "Performance Score",
        data: [88, 75, 92, 68, 85, 73, 80, 77],
        backgroundColor: "rgba(106, 106, 255, 0.4)",
        borderColor: "#8a7aff",
        borderWidth: 1.5,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { labels: { color: "#fff" } },
      tooltip: {
        backgroundColor: "rgba(30, 30, 40, 0.9)",
        borderColor: "#6a6aff",
        borderWidth: 1,
      },
    },
    scales: {
      x: { ticks: { color: "#aaa" }, grid: { color: "rgba(255,255,255,0.05)" } },
      y: { ticks: { color: "#aaa" }, grid: { color: "rgba(255,255,255,0.05)" } },
    },
  };

  return (
    <div className="analytics-wrapper">
      <Sidebar />
      <div className="analytics-main">
        <Topbar />

        <motion.div
          className="analytics-content"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* 🏷️ Page Header */}
          <section className="analytics-header glassy">
            <h2>Team Analytics Dashboard</h2>
            <p>
              Gain insights into your teams’ performance, participation trends,
              and growth — all within <strong>SocioSphere</strong>.
            </p>
          </section>

          {/* ⚡ Summary Cards */}
          <div className="stats-grid">
            <motion.div className="stat-card glassy" whileHover={{ scale: 1.05 }}>
              <h3>🏆 Top Performing Team</h3>
              <p><strong>Event Planning</strong> — 92%</p>
            </motion.div>

            <motion.div className="stat-card glassy" whileHover={{ scale: 1.05 }}>
              <h3>👥 Average Participation</h3>
              <p>81% Members Engaged</p>
            </motion.div>

            <motion.div className="stat-card glassy" whileHover={{ scale: 1.05 }}>
              <h3>📅 Events Hosted</h3>
              <p>12 Events this Semester</p>
            </motion.div>
          </div>

          {/* 📊 Charts Section */}
          <div className="charts-section">
            {/* 🔹 Line Chart */}
            <motion.div className="chart-card glassy" whileHover={{ scale: 1.02 }}>
              <h3>Event Participation Trends</h3>
              <Line data={eventData} options={chartOptions} />
            </motion.div>

            {/* 🔹 Bar Chart */}
            <motion.div className="chart-card glassy" whileHover={{ scale: 1.02 }}>
              <h3>Team Performance Comparison</h3>
              <Bar data={performanceData} options={chartOptions} />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
