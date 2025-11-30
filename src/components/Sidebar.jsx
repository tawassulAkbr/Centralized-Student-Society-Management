import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Home, Users, CalendarDays, MessageSquare, Settings, LogOut,
  ChevronLeft, ChevronRight, MessageCircle, LayoutDashboard,
  Megaphone, Briefcase, FileText, BarChart3, Bell, ShieldAlert
} from "lucide-react";
import { doc, getDoc } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { db } from "../firebase";
import "../dashboard.css";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [userRole, setUserRole] = useState("Student");
  const [hasTeam, setHasTeam] = useState(false);

  const auth = getAuth();

  useEffect(() => {
    const role = localStorage.getItem("verifiedRole") || "Student";
    setUserRole(role);

    const checkTeamStatus = async () => {
        const user = auth.currentUser;
        if (user) {
            try {
                const docSnap = await getDoc(doc(db, "users", user.uid));
                if (docSnap.exists() && docSnap.data().teamId) {
                    setHasTeam(true);
                }
            } catch (e) { console.error(e); }
        }
    };
    checkTeamStatus();
  }, [auth.currentUser]);

  const getMenuItems = () => {
    const roleLower = userRole.toLowerCase();

    // 1. ADMIN
    if (roleLower === "admin") {
      return [
        { name: "Control Panel", icon: <LayoutDashboard size={20} />, path: "/admin-dashboard" },
        { name: "Event Requests", icon: <FileText size={20} />, path: "/event-manager" },
        { name: "Feedback & Issues", icon: <ShieldAlert size={20} />, path: "/admin-feedback" },
        { name: "Settings", icon: <Settings size={20} />, path: "/settings" },
      ];
    }

    // 2. SOCIETY HEAD / PRESIDENT
    // This now covers all "Head" roles
    if (roleLower.includes("head") || roleLower.includes("president") || roleLower === "society_head") {
      return [
        // 👇 UPDATED: Points to the new Head Dashboard file
        { name: "Dashboard", icon: <LayoutDashboard size={20} />, path: "/head-dashboard" },
        
        { name: "Manage Teams", icon: <Briefcase size={20} />, path: "/team-management" },
        { name: "Team Analytics", icon: <BarChart3 size={20} />, path: "/team-analytics" },
        { name: "Event Proposal", icon: <FileText size={20} />, path: "/event-proposal" },
        { name: "Event Attendees", icon: <Users size={20} />, path: "/event-attendees" },
        { name: "Announcements", icon: <Bell size={20} />, path: "/announcement-manager" },
        { name: "Student Feedback", icon: <MessageSquare size={20} />, path: "/society-feedback" },
        { name: "Reports", icon: <BarChart3 size={20} />, path: "/reports" },
        { name: "Settings", icon: <Settings size={20} />, path: "/settings" },
      ];
    }

    // 3. STUDENT / TEAM MEMBER
    const items = [
      { name: "Dashboard", icon: <Home size={20} />, path: "/student-dashboard" },
      { name: "All Communities", icon: <Users size={20} />, path: "/communities" },
      { name: "Events", icon: <CalendarDays size={20} />, path: "/events" },
    ];

    if (hasTeam || roleLower.includes("team")) {
        items.push({ name: "Team Chat", icon: <MessageCircle size={20} />, path: "/team-chat" });
    }

    items.push({ name: "Settings", icon: <Settings size={20} />, path: "/settings" });

    return items;
  };

  const menuItems = getMenuItems();

  return (
    <div className={`sleek-sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-header">
        {!collapsed && <h2>Socio<span style={{ color: '#6a6aff' }}>Sphere</span></h2>}
        <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      <nav className="sidebar-menu">
        {menuItems.map((item, index) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={index}
              className={`sidebar-item ${isActive ? "active" : ""}`}
              onClick={() => navigate(item.path)}
              title={collapsed ? item.name : ""}
            >
              <span className="icon">{item.icon}</span>
              {!collapsed && <span className="label">{item.name}</span>}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={() => navigate("/logout")}>
          <LogOut size={20} />
          {!collapsed && <span style={{marginLeft: '10px'}}>Logout</span>}
        </button>
      </div>
    </div>
  );
}