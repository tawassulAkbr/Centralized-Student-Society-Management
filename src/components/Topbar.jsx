import React from "react";
import { Search, Bell } from "lucide-react";
import "../dashboard.css";
import { motion } from "framer-motion";




export default function Topbar() {
  return (
    <header className="topbar">
      {/* Left Section */}
      <div className="topbar-left">
        <h1 className="topbar-title">Student</h1>
      </div>

      {/* Right Section */}
      <div className="topbar-right">
        <button className="icon-btn" title="Search">
          <Search size={20} />
        </button>
        <button className="icon-btn" title="Notifications">
          <Bell size={20} />
        </button>
        <div className="profile-pic">
          <img
            src="/src/assets/profile.png"
            alt="Profile"
            title="View Profile"
          />

        </div>
      </div>

    </header>
  );
}
