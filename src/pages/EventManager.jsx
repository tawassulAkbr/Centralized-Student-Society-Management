import React, { useState } from "react";
import { motion } from "framer-motion";
import Sidebar from "../components/HeadSidebar";
import Topbar from "../components/Topbar";
import "../styles/EventManager.css";

/**
 * 🎯 EVENT MANAGER PAGE — PRESIDENT / HEAD VIEW
 * ------------------------------------------------------------
 * Allows society heads to:
 *  - Create new events
 *  - Set date, time, and venue
 *  - Upload poster/image
 *  - Edit or postpone existing events (future functionality)
 *
 * Fully glassmorphic UI with animated feedback.
 */

export default function EventManager() {
  // 🧠 State for event form fields
  const [eventData, setEventData] = useState({
    title: "",
    date: "",
    time: "",
    venue: "",
    description: "",
    image: null,
  });

  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState("");

  // 📸 Image preview
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEventData({ ...eventData, image: file });
      setPreview(URL.createObjectURL(file));
    }
  };

  // 💾 Form submission (mock)
  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus("✅ Event created successfully!");
    setTimeout(() => setStatus(""), 4000);
  };

  return (
    <div className="eventmanager-wrapper">
      <Sidebar />
      <div className="eventmanager-main">
        <Topbar />

        <motion.div
          className="eventmanager-content"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* 🏷️ Header */}
          <section className="eventmanager-header glassy">
            <h2>Event Management Panel</h2>
            <p>
              Plan, organize, and oversee society events efficiently in{" "}
              <strong>SocioSphere</strong>.
            </p>
          </section>

          {/* 📝 Event Creation Form */}
          <form className="event-form glassy" onSubmit={handleSubmit}>
            <h3>Create New Event</h3>

            <div className="form-group">
              <label>Event Title:</label>
              <input
                type="text"
                value={eventData.title}
                onChange={(e) =>
                  setEventData({ ...eventData, title: e.target.value })
                }
                required
                placeholder="e.g., IEEE Tech Symposium"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Date:</label>
                <input
                  type="date"
                  value={eventData.date}
                  onChange={(e) =>
                    setEventData({ ...eventData, date: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Time:</label>
                <input
                  type="time"
                  value={eventData.time}
                  onChange={(e) =>
                    setEventData({ ...eventData, time: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Venue:</label>
              <select
                value={eventData.venue}
                onChange={(e) =>
                  setEventData({ ...eventData, venue: e.target.value })
                }
                required
              >
                <option value="">Select Venue</option>
                <option value="FAST Auditorium">FAST Auditorium</option>
                <option value="Main Ground">Main Ground</option>
                <option value="Computer Lab 3">Computer Lab 3</option>
                <option value="Seminar Hall">Seminar Hall</option>
              </select>
            </div>

            <div className="form-group">
              <label>Description:</label>
              <textarea
                rows="4"
                value={eventData.description}
                onChange={(e) =>
                  setEventData({ ...eventData, description: e.target.value })
                }
                placeholder="Write about the event..."
              />
            </div>

            <div className="form-group">
              <label>Upload Poster:</label>
              <input type="file" accept="image/*" onChange={handleImageChange} />
              {preview && (
                <div className="image-preview">
                  <img src={preview} alt="Event Poster" />
                </div>
              )}
            </div>

            <button type="submit" className="create-btn">
              Create Event
            </button>

            {status && <p className="status-message">{status}</p>}
          </form>
        </motion.div>
      </div>
    </div>
  );
}
