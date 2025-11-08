import React, { useState } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import "../styles/Announcements.css";

/**
 * 📢 ANNOUNCEMENTS PAGE — SocioSphere
 * --------------------------------------------------------------
 * Purpose:
 *  - Display latest news, updates, and notices from societies.
 *  - Each card shows:
 *      • Society name
 *      • Announcement title & message
 *      • Type (Info / Reminder / Event)
 *      • Date
 *  - Users can mark announcements as read/unread.
 *
 * Future:
 *  - Integrate real-time notifications (Firebase or API)
 *  - Add sorting, pinning, and filter by society.
 */

export default function Announcements() {
  // 🔹 Example announcements data
  const [announcements, setAnnouncements] = useState([
    {
      id: 1,
      title: "Media Club Orientation",
      message:
        "All new members are invited to attend the Media Club orientation session this Friday at 3 PM in the Seminar Hall.",
      type: "Reminder",
      society: "FAST Media Club",
      date: "2025-11-02",
      isRead: false,
    },
    {
      id: 2,
      title: "IEEE Hackathon Registrations Open!",
      message:
        "Get ready for 36 hours of coding madness. Registration for IEEE Hackathon 2025 is now live!",
      type: "Event",
      society: "IEEE NUCES",
      date: "2025-11-05",
      isRead: false,
    },
    {
      id: 3,
      title: "Photography Workshop Recap",
      message:
        "A huge thanks to all participants who joined our first photography workshop! Highlights will be shared soon.",
      type: "Info",
      society: "FAST Media Club",
      date: "2025-10-25",
      isRead: true,
    },
  ]);

  // 🧠 Function: Toggle read/unread state
  const toggleRead = (id) => {
    setAnnouncements((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, isRead: !a.isRead } : a
      )
    );
  };

  // 📅 Sort announcements (latest first)
  const sortedAnnouncements = [...announcements].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );

  return (
    <div className="announcements-wrapper">
      {/* 🧭 Sidebar */}
      <Sidebar />

      {/* 🌈 Main Section */}
      <div className="announcements-main">
        <Topbar />

        {/* 📜 Content */}
        <div className="announcements-content">
          {/* 🏷️ Header */}
          <section className="announcements-header glass-card">
            <h2>Announcements</h2>
            <p>
              Stay updated with all the latest news, updates, and event alerts
              from your joined societies.
            </p>
          </section>

          {/* 🧾 Announcements List */}
          <div className="announcement-list">
            {sortedAnnouncements.map((a) => (
              <div
                className={`announcement-card glass-card ${
                  a.isRead ? "read" : "unread"
                }`}
                key={a.id}
              >
                {/* 🏷️ Society & Type */}
                <div className="announcement-meta">
                  <span className="society">{a.society}</span>
                  <span
                    className={`type ${
                      a.type === "Event"
                        ? "event"
                        : a.type === "Reminder"
                        ? "reminder"
                        : "info"
                    }`}
                  >
                    {a.type}
                  </span>
                </div>

                {/* 🧠 Title & Message */}
                <h3>{a.title}</h3>
                <p className="message">{a.message}</p>

                {/* 📅 Date */}
                <p className="date">
                  {new Date(a.date).toLocaleDateString("en-GB")}
                </p>

                {/* 🧩 Read/Unread Toggle */}
                <button
                  className="mark-btn"
                  onClick={() => toggleRead(a.id)}
                >
                  {a.isRead ? "Mark as Unread" : "Mark as Read"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
