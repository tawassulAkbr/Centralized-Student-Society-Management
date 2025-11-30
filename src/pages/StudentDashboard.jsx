import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { collection, query, where, onSnapshot, getDoc, doc } from "firebase/firestore"; // Removed limit for client-side filtering
import { getAuth } from "firebase/auth";
import { db } from "../firebase";
import { Calendar, MessageCircle, Star, Globe, Zap } from "lucide-react";
import "../styles/StudentDashboard.css";

export default function StudentDashboard() {
  const [events, setEvents] = useState([]);
  const [userData, setUserData] = useState({ name: "Student", role: "Student", teamName: "" });
  const [mySocieties, setMySocieties] = useState([]); // Joined + Fav IDs
  const [loading, setLoading] = useState(true);
  
  const auth = getAuth();
  const currentUser = auth.currentUser;
  const navigate = useNavigate();

  // 1. Fetch User Data & Interests (Joined/Favs)
  useEffect(() => {
    const fetchUserData = async () => {
      if (!currentUser) return;
      try {
        const userDoc = await getDoc(doc(db, "users", currentUser.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          setUserData({
            name: data.name || currentUser.displayName || "Student",
            role: data.role || "Student",
            teamName: data.teamName || ""
          });

          // Combine Joined and Favorites into one list of "Interests"
          const joined = data.joinedSocieties || [];
          const favs = data.favoriteSocieties || [];
          // Use Set to remove duplicates
          setMySocieties([...new Set([...joined, ...favs])]);
        }
      } catch (error) { console.error(error); }
    };
    fetchUserData();
  }, [currentUser]);

  // 2. Fetch Events & Filter by Interest
  useEffect(() => {
    // We fetch all Approved events and then filter in JS 
    // because 'in' query has limits and we want to show 'Recommended' vs 'All' logic
    const q = query(
      collection(db, "event_proposals"),
      where("status", "==", "Approved")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const allEvents = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // FILTER LOGIC:
      // If user has joined societies, show ONLY those events.
      // If user has NO joined societies, show ALL approved events (Discovery Mode).
      
      let relevantEvents = [];
      
      if (mySocieties.length > 0) {
        relevantEvents = allEvents.filter(event => 
            // Assuming 'societyId' is stored in event document
            mySocieties.includes(event.societyId)
        );
        
        // If no events from my societies, maybe show some random ones? 
        // For now, let's append all events if relevant is empty so dashboard isn't blank
        if (relevantEvents.length === 0) {
            relevantEvents = allEvents; 
        }
      } else {
        relevantEvents = allEvents;
      }

      setEvents(relevantEvents);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [mySocieties]); // Re-run when interests change

  const isTeamMember = userData.role.toLowerCase().includes("team") || userData.teamName;

  return (
    <div className="dashboard-wrapper">
      <Sidebar />
      <div className="dashboard-main">
        <Topbar />
        
        <motion.div className="dashboard-content" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <section className="dashboard-header glass-card">
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                <div>
                    <h2>Welcome Back, <span className="highlight">{userData.name.split(" ")[0]} 👋</span></h2>
                    <p>
                        {mySocieties.length > 0 
                            ? "Here are updates from the societies you follow." 
                            : "Join communities to see personalized event updates here!"}
                    </p>
                </div>
                {isTeamMember && (
                    <div className="team-badge-display">
                        <Star size={16} fill="#FFD700" color="#FFD700"/>
                        <span>Team Member</span>
                    </div>
                )}
            </div>
          </section>

          <div className="dashboard-columns">
            {/* Left Column */}
            <div className="left-column">
              <motion.div className="widget glass-card gradient-border" whileHover={{ scale: 1.02 }}>
                <h3>🌍 Communities</h3>
                <p style={{fontSize:'0.9rem', color:'#ccc'}}>Find societies and student groups.</p>
                <button className="view-btn" onClick={() => navigate("/communities")}>
                    <Globe size={16} /> Browse Communities
                </button>
              </motion.div>

              <motion.div className="widget glass-card gradient-border" whileHover={{ scale: 1.02 }}>
                <h3>🏛️ My Societies</h3>
                <ul>
                   {userData.teamName && <li>🏆 {userData.teamName}</li>}
                   {mySocieties.length > 0 ? (
                       <li>✅ Following {mySocieties.length} Societies</li>
                   ) : (
                       <li>✨ Not joined any yet</li>
                   )}
                </ul>
                <button className="view-btn" onClick={() => navigate("/my-societies")}>
                    View Details
                </button>
              </motion.div>
            </div>

            {/* Right Column */}
            <div className="right-column">
               {isTeamMember && (
                  <motion.div className="widget glass-card team-highlight-card" whileHover={{ scale: 1.02 }}>
                    <h3>🛡️ Team Workspace</h3>
                    <p style={{fontSize:'0.9rem', color:'#ddd', marginBottom:'15px'}}>Access your private team discussions.</p>
                    <button className="view-btn team-btn" onClick={() => navigate("/team-chat")}>
                        <MessageCircle size={16} /> Open Team Chat
                    </button>
                  </motion.div>
              )}

              <motion.div className="widget glass-card gradient-border" whileHover={{ scale: 1.01 }}>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'10px'}}>
                    <h3>
                        {mySocieties.length > 0 ? "⚡ Your Feed" : "🎫 Upcoming Events"}
                    </h3>
                </div>
                
                {loading ? <p style={{color:'#aaa'}}>Loading events...</p> : (
                    <ul className="event-list-dashboard">
                        {events.length === 0 ? (
                            <li style={{color:'#aaa', padding:'10px'}}>No events found matching your interests.</li>
                        ) : events.map(event => {
                            // Check if this event is from a joined society for highlighting
                            const isRecommended = mySocieties.includes(event.societyId);
                            
                            return (
                                <li key={event.id} className="event-item-row" onClick={() => navigate("/events")}>
                                    <div className="event-date-box">
                                        <Calendar size={14} />
                                        <span>{event.date}</span>
                                    </div>
                                    <div className="event-details-box">
                                        <strong>{event.title}</strong>
                                        {isRecommended && <small style={{color:'#6a6aff', display:'flex', alignItems:'center', gap:'3px'}}><Zap size={10}/> Recommended</small>}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
                <button className="view-btn" onClick={() => navigate("/events")}>
                    See All Events
                </button>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}