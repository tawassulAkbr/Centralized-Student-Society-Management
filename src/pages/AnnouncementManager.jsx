import React, { useState } from "react";
import { motion } from "framer-motion";
import Sidebar from "../components/HeadSidebar";
import Topbar from "../components/Topbar";
import "../styles/AnnouncementManager.css";

/**
 * 📢 ANNOUNCEMENT MANAGER PAGE — PRESIDENT / HEAD VIEW
 * ------------------------------------------------------------
 * Used to:
 *  - Create, schedule, and post announcements
 *  - Target all or specific teams
 *  - Manage existing announcements (mock for now)
 * 
 * Built with:
 *  - Glassmorphic form
 *  - Framer Motion transitions
 *  - Navy gradient background
 */

export default function AnnouncementManager() {
  const [announcement, setAnnouncement] = useState({
    title: "",
    message: "",
    team: "",
    date: "",
  });
  const [postedAnnouncements, setPostedAnnouncements] = useState([]);
  const [status, setStatus] = useState("");

  // 💾 Handle submit (mock)
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!announcement.title || !announcement.message) {
      setStatus("⚠️ Please fill all required fields!");
      return;
    }
    const newAnnouncement = { ...announcement, id: Date.now() };
    setPostedAnnouncements([newAnnouncement, ...postedAnnouncements]);
    setStatus("✅ Announcement posted successfully!");
    setTimeout(() => setStatus(""), 4000);
    setAnnouncement({ title: "", message: "", team: "", date: "" });
  };

  return (
    <div className="announcement-wrapper">
      <Sidebar />
      <div className="announcement-main">
        <Topbar />

        <motion.div
          className="announcement-content"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          {/* 🏷️ Header */}
          <section className="announcement-header glassy">
            <h2>Announcement Management</h2>
            <p>
              Share updates, reminders, or important news with all your society
              members in <strong>SocioSphere</strong>.
            </p>
          </section>

          {/* 📝 Announcement Form */}
          <form className="announcement-form glassy" onSubmit={handleSubmit}>
            <h3>Create New Announcement</h3>

            <div className="form-group">
              <label>Title:</label>
              <input
                type="text"
                value={announcement.title}
                onChange={(e) =>
                  setAnnouncement({ ...announcement, title: e.target.value })
                }
                placeholder="e.g., Society Meeting Update"
                required
              />
            </div>

            <div className="form-group">
              <label>Target Team:</label>
              <select
                value={announcement.team}
                onChange={(e) =>
                  setAnnouncement({ ...announcement, team: e.target.value })
                }
              >
                <option value="">All Teams</option>
                <option value="Finance">Finance</option>
                <option value="Event Planning">Event Planning</option>
                <option value="Media & Design">Media & Design</option>
                <option value="Technical">Technical</option>
                <option value="Marketing">Marketing</option>
              </select>
            </div>

            <div className="form-group">
              <label>Date (optional):</label>
              <input
                type="date"
                value={announcement.date}
                onChange={(e) =>
                  setAnnouncement({ ...announcement, date: e.target.value })
                }
              />
            </div>

            <div className="form-group">
              <label>Message:</label>
              <textarea
                rows="5"
                value={announcement.message}
                onChange={(e) =>
                  setAnnouncement({ ...announcement, message: e.target.value })
                }
                placeholder="Write your announcement here..."
                required
              />
            </div>

            <button type="submit" className="post-btn">
              Post Announcement
            </button>

            {status && <p className="status">{status}</p>}
          </form>

          {/* 📜 Posted Announcements List */}
          {postedAnnouncements.length > 0 && (
            <motion.section
              className="announcement-list glassy"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <h3>Recent Announcements</h3>
              <ul>
                {postedAnnouncements.map((a) => (
                  <li key={a.id}>
                    <h4>{a.title}</h4>
                    <p>{a.message}</p>
                    <div className="meta">
                      <span>📅 {a.date || "Today"}</span>
                      <span>🎯 {a.team || "All Teams"}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </motion.section>
          )}
        </motion.div>
      </div>
    </div>
  );
}
