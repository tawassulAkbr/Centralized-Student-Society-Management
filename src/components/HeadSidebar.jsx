// import React, { useState } from "react";
// import { useNavigate, useLocation } from "react-router-dom";
// import {
//   LayoutDashboard,
//   Users,
//   BarChart3,
//   CalendarDays,
//   Bell,
//   Settings,
//   LogOut,
//   Menu,
//   ChevronLeft,
//   ChevronRight,
// } from "lucide-react";
// import "../dashboard.css"; // reuse same base styling

// export default function HeadSidebar() {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const [collapsed, setCollapsed] = useState(false);

//   const menuItems = [
//     { name: "Dashboard", icon: <LayoutDashboard size={18} />, path: "/team-analytics" },
//     { name: "Teams", icon: <Users size={18} />, path: "/teams" },
//     { name: "Team Management", icon: <Users size={18} />, path: "/team-management" },
//     { name: "Events Manager", icon: <CalendarDays size={18} />, path: "/event-manager" },
//     { name: "Announcements", icon: <Bell size={18} />, path: "/announcement-manager" },
//     { name: "Reports", icon: <BarChart3 size={18} />, path: "/reports" },
//     { name: "Settings", icon: <Settings size={18} />, path: "/settings" },
//   ];

//   return (
//     <aside className={`sleek-sidebar ${collapsed ? "collapsed" : ""}`}>
//       {/* Collapse toggle */}
//       <button
//         className="collapse-btn"
//         onClick={() => setCollapsed(!collapsed)}
//       >
//         {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
//       </button>

//       {/* Logo */}
//       {!collapsed && (
//         <div className="sidebar-logo">
//           <h2 className="logo-text">SocioSphere</h2>
//           <p style={{ color: "#999", fontSize: "0.8rem" }}>Head Panel</p>
//         </div>
//       )}

//       {/* Menu */}
//       <nav className="sidebar-menu">
//         {menuItems.map((item, idx) => {
//           const isActive = location.pathname === item.path;
//           return (
//             <button
//               key={idx}
//               className={`sidebar-item ${isActive ? "active" : ""}`}
//               onClick={() => navigate(item.path)}
//               title={collapsed ? item.name : ""}
//             >
//               <span className="icon">{item.icon}</span>
//               {!collapsed && <span>{item.name}</span>}
//             </button>
//           );
//         })}
//       </nav>

//       {/* Logout */}
//       <div className="sidebar-footer">
//         <button className="logout-btn" onClick={() => navigate("/")}>
//           <LogOut size={18} /> {!collapsed && "Logout"}
//         </button>
//       </div>
//     </aside>
//   );
// }
