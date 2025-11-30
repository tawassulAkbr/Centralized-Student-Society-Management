import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import "../styles/Announcements.css";
import { getAuth } from "firebase/auth";
import { getFirestore, collection, getDocs, query, orderBy, where } from "firebase/firestore";
import { app } from "../firebase";

/**
 * 📢 ANNOUNCEMENTS PAGE — SocioSphere (View Only for All Users)
 * --------------------------------------------------------------
 * Purpose:
 *  - Display announcements from Admin and Society Heads
 *  - Filter announcements based on user role and target audience
 *  - All users can view appropriate announcements
 *  - Mark announcements as read/unread
 */

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [filteredAnnouncements, setFilteredAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState("");
  const [userSociety, setUserSociety] = useState("");
  
  const auth = getAuth(app);
  const db = getFirestore(app);

  // 📥 Fetch user data and announcements
  useEffect(() => {
    const fetchUserDataAndAnnouncements = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
          // Get user role from Firestore
          const userQuery = query(
            collection(db, "users"), 
            where("email", "==", user.email)
          );
          const userSnapshot = await getDocs(userQuery);
          
          if (!userSnapshot.empty) {
            const userData = userSnapshot.docs[0].data();
            setUserRole(userData.role);
            setUserSociety(userData.societyName || "");
          }
        }

        // Fetch all announcements
        const announcementsQuery = query(
          collection(db, "announcements"),
          orderBy("createdAt", "desc")
        );
        const snapshot = await getDocs(announcementsQuery);
        const announcementsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          isRead: false // Initialize all as unread
        }));
        
        setAnnouncements(announcementsData);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        setLoading(false);
      }
    };

    fetchUserDataAndAnnouncements();
  }, [auth, db]);

  // 🔍 Filter announcements based on user role and target audience
  useEffect(() => {
    if (announcements.length > 0 && userRole) {
      const filtered = announcements.filter(announcement => {
        // Admin can see all announcements
        if (userRole === "Admin") return true;
        
        // Society Heads can see all announcements (both "all" and "societies" targets)
        if (userRole === "Society Head") return true;
        
        // Society Team Members can see "all" and "societies" announcements
        if (userRole === "Society Team Member") {
          return announcement.target === "all" || announcement.target === "societies";
        }
        
        // Students can only see "all" announcements
        if (userRole === "Student") {
          return announcement.target === "all";
        }
        
        // Default: only show "all" announcements
        return announcement.target === "all";
      });
      
      setFilteredAnnouncements(filtered);
    }
  }, [announcements, userRole]);

  // 🧠 Function: Toggle read/unread state
  const toggleRead = (id) => {
    setFilteredAnnouncements((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, isRead: !a.isRead } : a
      )
    );
  };

  // Format date for display
  const formatDate = (timestamp) => {
    if (!timestamp) return "Unknown date";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // Get announcement type badge
  const getAnnouncementType = (authorRole, target) => {
    if (authorRole === "Admin") {
      return target === "societies" ? "Admin (Societies)" : "Admin";
    }
    return authorRole;
  };

  // Get badge class for styling
  const getBadgeClass = (authorRole, target) => {
    if (authorRole === "Admin") {
      return target === "societies" ? "admin-societies" : "admin";
    }
    return authorRole.toLowerCase().replace(' ', '-');
  };

  // Get target audience display
  const getTargetDisplay = (target) => {
    return target === "societies" ? "🏛️ Societies Only" : "👥 All Users";
  };

  if (loading) {
    return (
      <div className="announcements-wrapper">
        <Sidebar />
        <div className="announcements-main">
          <Topbar />
          <div className="announcements-content">
            <div className="loading-message">Loading announcements...</div>
          </div>
        </div>
      </div>
    );
  }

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
              from Admin and Society Heads.
            </p>
            <div className="announcement-stats">
              <span>Showing: {filteredAnnouncements.length} of {announcements.length} announcements</span>
              {userRole && (
                <span className="user-role">Logged in as: <strong>{userRole}</strong></span>
              )}
            </div>
          </section>

          {/* Information about viewing permissions */}
          {userRole && userRole !== "Admin" && userRole !== "Society Head" && (
            <div className="viewing-info glass-card">
              <h4>📋 Viewing Information</h4>
              <p>
                {userRole === "Society Team Member" 
                  ? "You can see announcements for all users and societies-only announcements."
                  : "You can see announcements meant for all users."
                }
              </p>
            </div>
          )}

          {/* 🧾 Announcements List */}
          {filteredAnnouncements.length === 0 ? (
            <div className="no-announcements glass-card">
              <h3>📭 No Announcements Available</h3>
              <p>
                {announcements.length === 0
                  ? "There are no announcements to display at the moment."
                  : "No announcements match your current viewing permissions."
                }
              </p>
              <p>Check back later for updates from Admin and Society Heads.</p>
            </div>
          ) : (
            <div className="announcement-list">
              {filteredAnnouncements.map((a) => (
                <div
                  className={`announcement-card glass-card ${
                    a.isRead ? "read" : "unread"
                  }`}
                  key={a.id}
                >
                  {/* 🏷️ Author & Type */}
                  <div className="announcement-meta">
                    <div className="author-section">
                      <span className="author">{a.author}</span>
                      <span className={`type ${getBadgeClass(a.authorRole, a.target)}`}>
                        {getAnnouncementType(a.authorRole, a.target)}
                      </span>
                      <span className="target-info">
                        {getTargetDisplay(a.target)}
                      </span>
                    </div>
                    {a.authorSociety && (
                      <span className="society-badge">🏛️ {a.authorSociety}</span>
                    )}
                  </div>

                  {/* 🧠 Title & Message */}
                  <h3>{a.title}</h3>
                  <p className="message">{a.message}</p>

                  {/* 📅 Date & Actions */}
                  <div className="announcement-footer">
                    <div className="date-info">
                      <p className="date">📅 {formatDate(a.createdAt)}</p>
                    </div>
                    
                    {/* 🧩 Read/Unread Toggle */}
                    <button
                      className={`mark-btn ${a.isRead ? 'read' : 'unread'}`}
                      onClick={() => toggleRead(a.id)}
                    >
                      {a.isRead ? "Mark as Unread" : "Mark as Read"}
                    </button>
                  </div>

                  {/* Read status indicator */}
                  <div className={`read-indicator ${a.isRead ? 'read' : 'unread'}`}>
                    {a.isRead ? "✓ Read" : "● Unread"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}