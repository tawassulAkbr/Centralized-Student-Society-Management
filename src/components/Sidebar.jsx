import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Home,
  Users,
  CalendarDays,
  MessageSquare,
  Bell,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";
import "../dashboard.css";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState("");

  const menuItems = [
    { name: "Dashboard", icon: <Home size={18} />, path: "/student-dashboard" },
    { name: "All Communities", icon: <Users size={18} />, path: "/communities" },
    { name: "My Societies", icon: <MessageSquare size={18} />, path: "/my-societies" },
    { name: "Events", icon: <CalendarDays size={18} />, path: "/events" },
    { name: "Announcements", icon: <Bell size={18} />, path: "/announcements" },
    { name: "Settings", icon: <Settings size={18} />, path: "/settings" },
  ];

  const filteredItems = menuItems.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <aside className={`sleek-sidebar ${collapsed ? "collapsed" : ""}`}>
      {/* Collapse Toggle */}
      <button
        className="collapse-btn"
        onClick={() => setCollapsed(!collapsed)}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
      </button>

      {/* Logo Section */}
      {!collapsed && (
        <div className="sidebar-logo">
          <h2 className="logo-text">SocioSphere</h2>
        </div>
      )}

      {/* Search Bar */}
      <div className="sidebar-search">
        <Search size={18} color="#888" />
        {!collapsed && (
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        )}
      </div>

      {/* Menu Items */}
      <nav className="sidebar-menu">
        {filteredItems.map((item, i) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={i}
              className={`sidebar-item ${isActive ? "active" : ""}`}
              onClick={() => navigate(item.path)}
              title={collapsed ? item.name : ""}
            >
              <span className="icon">{item.icon}</span>
              {!collapsed && <span>{item.name}</span>}
            </button>
          );
        })}
      </nav>

      {/* Profile Section */}
      <div className="sidebar-footer">
        {!collapsed && (
          <div className="profile-info">
            <div className="avatar-container">
              <img src="/src/assets/profile.png" alt="Profile" />
              <span className="online-dot"></span>
            </div>
            <div>
              <h4>Hi, Student 👋</h4>
              <p>Member</p>
            </div>
          </div>
        )}
        <button className="logout-btn" onClick={() => navigate("/")}>
          <LogOut size={18} /> {!collapsed && "Logout"}
        </button>
      </div>
    </aside>
  );

}
