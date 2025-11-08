import React, { useState } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import "../styles/Events.css";
import PageTransition from "../components/PageTransition"; // ✅ import

/**
 * 📅 EVENTS PAGE — SocioSphere
 * --------------------------------------------------------------
 * Purpose:
 *  - Display all campus events in an elegant, card-based layout.
 *  - Allow students to filter events (Upcoming / Joined / Past).
 *  - Consistent layout with Sidebar + Topbar.
 *
 * Future Upgrades:
 *  - Integrate API for real events.
 *  - Add RSVP, reminders, and event details modal.
 */

export default function Events() {
  // 🗓️ Example event data (replace with API data later)
  const [events] = useState([
    {
      id: 1,
      title: "IEEE Tech Symposium",
      date: "2025-11-05",
      location: "Main Auditorium",
      status: "Upcoming",
      society: "IEEE NUCES",
      image: "/src/assets/event-tech.jpg",
    },
    {
      id: 2,
      title: "Drama Night 2025",
      date: "2025-11-15",
      location: "FAST Amphitheatre",
      status: "Upcoming",
      society: "FAST Dramatics Society",
      image: "/src/assets/event-drama.jpg",
    },
    {
      id: 3,
      title: "Media Photography Challenge",
      date: "2025-10-20",
      location: "Media Lab",
      status: "Past",
      society: "FAST Media Club",
      image: "/src/assets/event-media.jpg",
    },
    {
      id: 4,
      title: "Hackathon 2025",
      date: "2025-12-10",
      location: "Lab 401",
      status: "Upcoming",
      society: "ACM NUCES",
      image: "/src/assets/event-hack.jpg",
    },
  ]);

  // 🧭 Filter State
  const [filter, setFilter] = useState("All");

  // 🧮 Filtered Events
  const filteredEvents =
    filter === "All"
      ? events
      : events.filter((event) => event.status === filter);

  return (
    <div className="events-page-wrapper">
      {/* 🧭 Sidebar */}
      <Sidebar />

      {/* 🌈 Main Content */}
      <div className="events-main">
        <Topbar />

        {/* 📜 Scrollable Body */}
        <div className="events-content">
          {/* 🏷️ Header */}
          <section className="events-header glass-card">
            <h2>Campus Events</h2>
            <p>
              Stay updated with all upcoming and ongoing campus events. Join, participate, and make
              memories!
            </p>

            {/* 🎚️ Filter Buttons */}
            <div className="event-filters">
              {["All", "Upcoming", "Past"].map((type) => (
                <button
                  key={type}
                  className={`filter-btn ${filter === type ? "active" : ""}`}
                  onClick={() => setFilter(type)}
                >
                  {type}
                </button>
              ))}
            </div>
          </section>

          {/* 🧩 Event Cards */}
          <div className="event-grid">
            {filteredEvents.map((event) => (
              <div className="event-card glass-card" key={event.id}>
                {/* 🖼️ Banner */}
                <img src={event.image} alt={event.title} className="event-img" />

                {/* 🧾 Info */}
                <div className="event-info">
                  <h3>{event.title}</h3>
                  <p className="society">{event.society}</p>
                  <p className="date">
                    📅 {new Date(event.date).toLocaleDateString()} • 📍 {event.location}
                  </p>

                  {/* 🔖 Status Tag */}
                  <span
                    className={`status-tag ${
                      event.status === "Upcoming" ? "upcoming" : "past"
                    }`}
                  >
                    {event.status}
                  </span>
                </div>

                {/* 🔘 CTA Button */}
                {event.status === "Upcoming" ? (
                  <button className="join-event-btn">Register</button>
                ) : (
                  <button className="view-summary-btn">View Summary</button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
  return (
    <div className="events-page-wrapper">
      <Sidebar />
      <div className="events-main">
        <Topbar />

        {/* ✨ Smooth Page Animation */}
        <PageTransition>
          <div className="events-content">
            ... your existing code ...
          </div>
        </PageTransition>
      </div>
    </div>
  );

}
