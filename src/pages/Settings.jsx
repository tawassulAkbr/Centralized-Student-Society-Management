import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import "../styles/Settings.css";

/**
 * ⚙️ SETTINGS PAGE — SocioSphere
 * ------------------------------------------------------------------
 * Purpose:
 *  - Allow users to manage their profile, preferences, and notifications.
 *  - Visually consistent with the rest of the dashboard.
 *  - Demonstrates form handling with state management.
 *
 * Future Enhancements:
 *  - Connect with backend for user settings persistence.
 *  - Add profile picture upload & dark/light theme toggle globally.
 */

export default function Settings() {
  const navigate = useNavigate();

  // 🧾 User settings state
  const [settings, setSettings] = useState({
    name: "Zubair Ahmed",
    email: "zubair@student.nu.edu.pk",
    role: "Student",
    theme: "Dark",
    notifications: true,
  });

  // 🧠 Generic handler for text/checkbox/select inputs
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // 💾 Handle form submit
  const handleSave = (e) => {
    e.preventDefault();
    alert("✅ Settings saved successfully!");
  };

  // 🚪 Logout handler – simply go to /logout (already wired in App.jsx)
  const handleLogout = () => navigate("/logout");

  return (
    <div className="settings-wrapper">
      {/* 🧭 Sidebar */}
      <Sidebar />

      {/* 🌈 Main Section */}
      <div className="settings-main">
        <Topbar />

        {/* 📜 Content */}
        <div className="settings-content">
          {/* 🏷️ Header */}
          <section className="settings-header glass-card">
            <h2>Profile & Preferences</h2>
            <p>
              Manage your personal information, theme preferences, and
              notification settings.
            </p>
          </section>

          {/* 🧩 Settings Form */}
          <form className="settings-form glass-card" onSubmit={handleSave}>
            {/* 👤 Profile Information */}
            <div className="form-group">
              <label>Full Name:</label>
              <input
                type="text"
                name="name"
                value={settings.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email:</label>
              <input
                type="email"
                name="email"
                value={settings.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Role:</label>
              <select
                name="role"
                value={settings.role}
                onChange={handleChange}
                required
              >
                <option value="Student">🎓 Student</option>
                <option value="Society Head">🤝 Society Head</option>
                <option value="Society Team Member">👥 Team Member</option>
                <option value="Admin">🧑‍💼 Admin</option>
              </select>
            </div>

            {/* 🌗 Theme Selection */}
            <div className="form-group">
              <label>Theme:</label>
              <select
                name="theme"
                value={settings.theme}
                onChange={handleChange}
              >
                <option value="Dark">🌙 Dark</option>
                <option value="Light">☀️ Light</option>
              </select>
            </div>

            {/* 🔔 Notifications */}
            <div className="form-group toggle-row">
              <label>Enable Notifications:</label>
              <input
                type="checkbox"
                name="notifications"
                checked={settings.notifications}
                onChange={handleChange}
              />
            </div>

            {/* 💾 Save Button */}
            <button type="submit" className="save-btn">
              Save Changes
            </button>

            {/* 🚪 Logout Button */}
            <button
              type="button"
              className="logout-btn"
              onClick={handleLogout}
              style={{
                marginTop: "1rem",
                backgroundColor: "#ff4d4f",
                color: "#fff",
              }}
            >
              🔒 Logout
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}