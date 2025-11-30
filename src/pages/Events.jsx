import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  doc, 
  setDoc, 
  updateDoc, 
  getDoc,
  addDoc,
  increment 
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { db } from "../firebase";
import { Calendar, ArrowRight, Users } from "lucide-react";
import "../styles/Events.css";
import PageTransition from "../components/PageTransition";

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registeringEventId, setRegisteringEventId] = useState(null);
  
  // Registration Inputs
  const [teamName, setTeamName] = useState("");
  const [showInputFor, setShowInputFor] = useState(null);

  const auth = getAuth();
  const currentUser = auth.currentUser;

  // 1. Fetch Events
  useEffect(() => {
    const q = query(
      collection(db, "event_proposals"),
      where("status", "in", ["Pending", "Approved"]) 
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setEvents(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Handle Team Registration
  const handleRegister = async (event) => {
    if (!currentUser) return alert("Please login first.");
    
    // Show input if not yet shown
    if (showInputFor !== event.id) {
        setShowInputFor(event.id);
        return;
    }

    if (!teamName.trim()) return alert("Please enter a Team Name.");
    
    setRegisteringEventId(event.id);

    try {
      // A. Create the Team Document in 'teams' collection
      // This is the "Chat Room" container
      const teamRef = await addDoc(collection(db, "teams"), {
          name: teamName,
          eventId: event.id,
          eventName: event.title,
          members: [currentUser.uid],
          createdBy: currentUser.uid,
          createdAt: new Date()
      });

      // B. Update the User's Profile
      // Assign them this teamId so they can access the chat
      const userRef = doc(db, "users", currentUser.uid);
      await updateDoc(userRef, {
          teamId: teamRef.id,       // Access key for chat
          teamName: teamName,       // Display name
          currentEventId: event.id,  // Which event they are in
          role: "Team Lead"         // Optional: Mark them as lead
      });

      // C. Register in the Event's sub-collection (for Head's stats)
      await setDoc(doc(db, "event_proposals", event.id, "registrations", currentUser.uid), {
          userId: currentUser.uid,
          name: currentUser.displayName || "Student",
          email: currentUser.email,
          teamName: teamName,
          role: "Team Lead",
          registeredAt: new Date()
      });

      // D. Increment Event Count
      await updateDoc(doc(db, "event_proposals", event.id), {
          registrationCount: increment(1)
      });

      alert(`Success! Team "${teamName}" created. You can now use Team Chat.`);
      setTeamName("");
      setShowInputFor(null);

    } catch (error) {
      console.error("Registration failed:", error);
      alert("Error registering team.");
    } finally {
      setRegisteringEventId(null);
    }
  };

  return (
    <div className="events-page-wrapper">
      <Sidebar />
      <div className="events-main">
        <Topbar />
        <PageTransition>
          <div className="events-content">
            <section className="events-header glass-card">
              <h2>🚀 Campus Events</h2>
              <p>Register as a team to get instant access to your private Team Chat workspace.</p>
            </section>

            <div className="event-grid">
              {loading ? <p>Loading...</p> : events.map((event) => (
                <div className="event-card glass-card" key={event.id}>
                  <div className="event-info">
                    <h3>{event.title}</h3>
                    <p className="society">{event.societyName}</p>
                    <p className="date">📅 {event.date} • 📍 {event.location}</p>
                    
                    <div style={{marginTop:'10px', display:'flex', gap:'10px'}}>
                         <span className={`status-tag ${event.status === "Pending" ? "pending" : "upcoming"}`} style={{ background: event.status === "Pending" ? "#ffa502" : "#4caf50" }}>
                            {event.status === "Pending" ? "Pending" : "Verified"}
                        </span>
                        <span style={{color:'#aaa', fontSize:'0.85rem'}}>
                            👥 {event.registrationCount || 0} Reg.
                        </span>
                    </div>
                  </div>

                  {/* Input Area for Team Name */}
                  {showInputFor === event.id && (
                      <div style={{marginTop:'10px', marginBottom:'10px'}}>
                          <input 
                            type="text" 
                            placeholder="Enter Team Name..." 
                            value={teamName}
                            onChange={(e) => setTeamName(e.target.value)}
                            style={{
                                width: '100%', padding:'10px', borderRadius:'6px', 
                                border:'1px solid #6a6aff', background:'rgba(0,0,0,0.3)', color:'white'
                            }}
                          />
                      </div>
                  )}

                  <button 
                    className="join-event-btn" 
                    onClick={() => handleRegister(event)}
                    disabled={registeringEventId === event.id}
                    style={{ background: registeringEventId === event.id ? "#555" : "" }}
                  >
                    {registeringEventId === event.id ? "Creating Team..." : 
                     showInputFor === event.id ? "Confirm Registration" : "Register as Team"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </PageTransition>
      </div>
    </div>
  );
}