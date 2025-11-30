import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Bar, Line } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, BarElement, LineElement, Tooltip, Legend } from "chart.js";
import Sidebar from "../components/Sidebar"; // 👈 UPDATED IMPORT
import Topbar from "../components/Topbar";
import "../styles/TeamAnalytics.css";
import { useNavigate } from "react-router-dom";

// Firebase imports for Notification Check
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase";

// ✅ Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, PointElement, BarElement, LineElement, Tooltip, Legend);

export default function TeamAnalytics() {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0); // 🔔 State for notifications
  const navigate = useNavigate();

  // 🔒 Security Verification
  useEffect(() => {
    const checkSecurityVerification = () => {
      const securityVerified = localStorage.getItem('securityVerified');
      const verifiedRole = localStorage.getItem('verifiedRole');
      
      if (!securityVerified || verifiedRole !== "society_head") {
        localStorage.removeItem('adminUser');
        localStorage.removeItem('securityVerified');
        localStorage.removeItem('verifiedRole');
        localStorage.removeItem('verifiedEmail');
        navigate("/login");
        return false;
      }
      return true;
    };

    if (!checkSecurityVerification()) return;

    fetchAnalyticsData();
    checkNotifications(); // 🔔 Check for messages on load
  }, [navigate]);

  // 🔹 Fetch Unread Notifications Count
  const checkNotifications = async () => {
    const email = localStorage.getItem("verifiedEmail");
    if (!email) return;

    try {
      const q = query(
        collection(db, "notifications"),
        where("recipientEmail", "==", email),
        where("isRead", "==", false)
      );
      const snap = await getDocs(q);
      setUnreadCount(snap.size);
    } catch (error) {
      console.error("Error checking notifications", error);
    }
  };

  // 🔹 Fetch analytics data (mock for now)
  const fetchAnalyticsData = async () => {
    try {
      const mockData = {
        eventParticipation: {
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
        },
        teamPerformance: {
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
        },
        stats: {
          topTeam: { name: "Event Planning", score: "92%" },
          avgParticipation: "81%",
          eventsHosted: "12",
        }
      };
      setAnalyticsData(mockData);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching analytics data:", error);
      setLoading(false);
    }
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

  if (loading) {
    return (
      <div className="dashboard-wrapper">
        <Sidebar />
        <div className="dashboard-main">
          <Topbar />
          <div className="loading">Loading analytics data...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-wrapper">
      <Sidebar />
      <div className="dashboard-main">
        <Topbar />

        <motion.div
          className="dashboard-content"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* 🏷️ Page Header */}
          <section className="dashboard-header glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2>Team Analytics Dashboard</h2>
                    <p>Gain insights into your teams' performance and growth.</p>
                </div>

                {/* 🔔 Notification Alert Button */}
                <button 
                    onClick={() => navigate('/society-notifications')}
                    style={{
                        background: unreadCount > 0 ? '#ff4d4d' : '#2b2b40',
                        color: 'white',
                        border: 'none',
                        padding: '10px 20px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                        transition: '0.3s'
                    }}
                >
                    {unreadCount > 0 ? `⚠️ ${unreadCount} Unread Alerts` : `🔔 Inbox`}
                </button>
            </div>
          </section>

          {/* ⚡ Summary Cards */}
          <div className="stats-grid">
            <motion.div className="stat-card glassy" whileHover={{ scale: 1.05 }}>
              <h3>🏆 Top Performing Team</h3>
              <p><strong>{analyticsData.stats.topTeam.name}</strong> — {analyticsData.stats.topTeam.score}</p>
            </motion.div>

            <motion.div className="stat-card glassy" whileHover={{ scale: 1.05 }}>
              <h3>👥 Average Participation</h3>
              <p>{analyticsData.stats.avgParticipation} Members Engaged</p>
            </motion.div>

            <motion.div className="stat-card glassy" whileHover={{ scale: 1.05 }}>
              <h3>📅 Events Hosted</h3>
              <p>{analyticsData.stats.eventsHosted} Events this Semester</p>
            </motion.div>
          </div>

          {/* 📊 Charts Section */}
          <div className="charts-section">
            <motion.div className="chart-card glassy" whileHover={{ scale: 1.02 }}>
              <h3>Event Participation Trends</h3>
              <Line data={analyticsData.eventParticipation} options={chartOptions} />
            </motion.div>

            <motion.div className="chart-card glassy" whileHover={{ scale: 1.02 }}>
              <h3>Team Performance Comparison</h3>
              <Bar data={analyticsData.teamPerformance} options={chartOptions} />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}