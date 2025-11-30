import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Sidebar from "../components/HeadSidebar";
import Topbar from "../components/Topbar";
import "../styles/AnnouncementManager.css";
import { getAuth } from "firebase/auth";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, query, orderBy, where } from "firebase/firestore";
import { app } from "../firebase";

/**
 * 📢 ANNOUNCEMENT MANAGER PAGE — ADMIN & SOCIETY HEAD VIEW
 * ------------------------------------------------------------
 * Role-based permissions:
 *  - Admin: Can post announcements for everyone/societies & delete any announcement
 *  - Society Head: Can post announcements & delete only their own
 */

export default function AnnouncementManager() {
  const [announcement, setAnnouncement] = useState({
    title: "",
    message: "",
    target: "all" // all, societies
  });
  const [postedAnnouncements, setPostedAnnouncements] = useState([]);
  const [status, setStatus] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState("");
  const [userSociety, setUserSociety] = useState("");
  
  const auth = getAuth(app);
  const db = getFirestore(app);

  // 🔐 Fetch current user and role
  useEffect(() => {
    const fetchUserData = async () => {
      const user = auth.currentUser;
      if (user) {
        setCurrentUser(user);
        
        try {
          // Get user data from Firestore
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
        } catch (error) {
          console.error("Error fetching user data:", error);
        }
      }
    };

    fetchUserData();
    fetchAnnouncements();
  }, [auth, db]);

  // 📥 Fetch announcements from Firestore
  const fetchAnnouncements = async () => {
    try {
      const announcementsQuery = query(
        collection(db, "announcements"),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(announcementsQuery);
      const announcementsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setPostedAnnouncements(announcementsData);
    } catch (error) {
      console.error("Error fetching announcements:", error);
    }
  };

  // 💾 Handle submit to Firestore
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!announcement.title || !announcement.message) {
      setStatus("⚠️ Please fill all required fields!");
      return;
    }

    // Check if user has permission to post
    if (userRole !== "Admin" && userRole !== "Society Head") {
      setStatus("❌ You don't have permission to post announcements!");
      return;
    }

    try {
      const newAnnouncement = {
        title: announcement.title,
        message: announcement.message,
        target: announcement.target,
        author: currentUser.displayName || currentUser.email,
        authorEmail: currentUser.email,
        authorRole: userRole,
        authorSociety: userSociety,
        createdAt: new Date(),
      };

      await addDoc(collection(db, "announcements"), newAnnouncement);
      
      setStatus("✅ Announcement posted successfully!");
      setTimeout(() => setStatus(""), 4000);
      setAnnouncement({ title: "", message: "", target: "all" });
      
      // Refresh the announcements list
      fetchAnnouncements();
    } catch (error) {
      console.error("Error posting announcement:", error);
      setStatus("❌ Error posting announcement!");
    }
  };

  // 🗑️ Handle delete announcement
  const handleDelete = async (announcementId, announcementAuthorEmail, announcementAuthorRole) => {
    // Check permissions
    if (userRole === "Admin") {
      // Admin can delete any announcement
      await deleteAnnouncement(announcementId);
    } else if (userRole === "Society Head" && announcementAuthorEmail === currentUser.email) {
      // Society Head can only delete their own announcements
      await deleteAnnouncement(announcementId);
    } else {
      setStatus("❌ You can only delete your own announcements!");
      setTimeout(() => setStatus(""), 4000);
    }
  };

  const deleteAnnouncement = async (announcementId) => {
    try {
      await deleteDoc(doc(db, "announcements", announcementId));
      setStatus("🗑️ Announcement deleted successfully!");
      setTimeout(() => setStatus(""), 4000);
      fetchAnnouncements();
    } catch (error) {
      console.error("Error deleting announcement:", error);
      setStatus("❌ Error deleting announcement!");
    }
  };

  // Format date for display
  const formatDate = (timestamp) => {
    if (!timestamp) return "Today";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // Get target audience display text
  const getTargetDisplay = (target) => {
    switch (target) {
      case "all":
        return "👥 All Users";
      case "societies":
        return "🏛️ Societies Only";
      default:
        return "👥 All Users";
    }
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
              {userRole === "Admin" 
                ? "Post announcements for all users or societies only. Manage all announcements."
                : userRole === "Society Head"
                ? "Post announcements for all users. Manage your own announcements."
                : "You don't have permission to manage announcements."
              }
            </p>
            {userRole && (
              <div className="user-role-badge">
                Logged in as: <strong>{userRole}</strong>
                {userSociety && <span> | {userSociety}</span>}
              </div>
            )}
          </section>

          {/* 📝 Announcement Form (Only for Admin & Society Head) */}
          {(userRole === "Admin" || userRole === "Society Head") && (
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
                  placeholder="e.g., Important Society Update"
                  required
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

              {/* Target Audience Selection - Only for Admin */}
              {userRole === "Admin" && (
                <div className="form-group">
                  <label>Target Audience:</label>
                  <div className="target-options">
                    <label className="target-option">
                      <input
                        type="radio"
                        value="all"
                        checked={announcement.target === "all"}
                        onChange={(e) => setAnnouncement({ ...announcement, target: e.target.value })}
                      />
                      <span>👥 All Users (Students, Teams, Societies)</span>
                    </label>
                    <label className="target-option">
                      <input
                        type="radio"
                        value="societies"
                        checked={announcement.target === "societies"}
                        onChange={(e) => setAnnouncement({ ...announcement, target: e.target.value })}
                      />
                      <span>🏛️ Societies Only (Heads & Teams)</span>
                    </label>
                  </div>
                </div>
              )}

              <div className="announcement-info">
                {userRole === "Admin" ? (
                  <>
                    <p>📢 This announcement will be visible to: <strong>{getTargetDisplay(announcement.target)}</strong></p>
                    <p>👑 You can delete any announcement (yours or Society Heads').</p>
                  </>
                ) : (
                  <>
                    <p>📢 This announcement will be visible to <strong>all users</strong>.</p>
                    <p>👤 You can only delete announcements that you created.</p>
                  </>
                )}
              </div>

              <button type="submit" className="post-btn">
                Post Announcement
              </button>

              {status && <p className="status">{status}</p>}
            </form>
          )}

          {/* 📜 Posted Announcements List */}
          {postedAnnouncements.length > 0 && (
            <motion.section
              className="announcement-list glassy"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <h3>Recent Announcements ({postedAnnouncements.length})</h3>
              <div className="announcements-grid">
                {postedAnnouncements.map((announcement) => (
                  <div key={announcement.id} className="announcement-item">
                    <div className="announcement-header-info">
                      <div className="announcement-title-section">
                        <h4>{announcement.title}</h4>
                        <span className="target-badge">
                          {getTargetDisplay(announcement.target)}
                        </span>
                      </div>
                      {(userRole === "Admin" || 
                        (userRole === "Society Head" && announcement.authorEmail === currentUser?.email)) && (
                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(
                            announcement.id, 
                            announcement.authorEmail, 
                            announcement.authorRole
                          )}
                          title="Delete announcement"
                        >
                          🗑️ Delete
                        </button>
                      )}
                    </div>
                    <p className="announcement-message">{announcement.message}</p>
                    <div className="announcement-meta">
                      <div className="author-info">
                        <span className="author">By: {announcement.author}</span>
                        <span className={`role-badge ${announcement.authorRole?.toLowerCase().replace(' ', '-')}`}>
                          {announcement.authorRole}
                        </span>
                        {announcement.authorSociety && (
                          <span className="society-badge">🏛️ {announcement.authorSociety}</span>
                        )}
                      </div>
                      <span className="date">📅 {formatDate(announcement.createdAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.section>
          )}

          {/* 🔐 No Permission Message */}
          {userRole && userRole !== "Admin" && userRole !== "Society Head" && (
            <motion.section
              className="no-permission glassy"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <h3>❌ Access Denied</h3>
              <p>You need to be an <strong>Admin</strong> or <strong>Society Head</strong> to manage announcements.</p>
              <p>You can view announcements in the main announcements page.</p>
            </motion.section>
          )}
        </motion.div>
      </div>
    </div>
  );
}