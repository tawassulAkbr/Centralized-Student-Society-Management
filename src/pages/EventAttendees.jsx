import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { 
  collection, 
  query, 
  where, 
  getDocs 
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { db } from "../firebase";
import "../styles/TeamAnalytics.css"; 

export default function EventAttendees() {
  const [myEvents, setMyEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [attendees, setAttendees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingAttendees, setLoadingAttendees] = useState(false);

  const auth = getAuth();
  const userId = auth.currentUser?.uid;

  useEffect(() => {
    if (!userId) return;

    const fetchMyEvents = async () => {
      try {
        const q = query(collection(db, "event_proposals"), where("submittedBy", "==", userId));
        const querySnapshot = await getDocs(q);
        
        const eventsList = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        setMyEvents(eventsList);
      } catch (error) {
        console.error("Error fetching my events:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMyEvents();
  }, [userId]);

  const fetchAttendees = async (eventId) => {
    setLoadingAttendees(true);
    setAttendees([]);
    try {
        const attendeesRef = collection(db, "event_proposals", eventId, "registrations");
        const snapshot = await getDocs(attendeesRef);
        
        const attendeesList = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        setAttendees(attendeesList);
    } catch (error) {
        console.error("Error fetching attendees:", error);
    } finally {
        setLoadingAttendees(false);
    }
  };

  const handleEventClick = (event) => {
    setSelectedEvent(event);
    fetchAttendees(event.id);
  };

  return (
    <div className="analytics-wrapper">
      <Sidebar />
      <div className="analytics-main">
        <Topbar />
        
        <div className="analytics-content" style={{ padding: "2rem", display: "flex", gap: "20px" }}>
          
          {/* LEFT PANEL */}
          <div className="glass-card" style={{ flex: 1, maxHeight: "80vh", overflowY: "auto" }}>
            <h3>📅 My Events</h3>
            <p style={{color:"#aaa", fontSize:"0.9rem", marginBottom:"20px"}}>Select an event.</p>
            
            {loading ? <p>Loading events...</p> : myEvents.length === 0 ? (
                <p>No events found.</p>
            ) : (
                <div style={{display:"flex", flexDirection:"column", gap:"10px"}}>
                    {myEvents.map(event => (
                        <div 
                            key={event.id}
                            onClick={() => handleEventClick(event)}
                            style={{
                                padding: "15px",
                                background: selectedEvent?.id === event.id ? "rgba(106, 106, 255, 0.2)" : "rgba(255,255,255,0.05)",
                                border: selectedEvent?.id === event.id ? "1px solid #6a6aff" : "1px solid transparent",
                                borderRadius: "8px",
                                cursor: "pointer",
                                transition: "all 0.2s"
                            }}
                        >
                            <h4 style={{margin:0}}>{event.title}</h4>
                            <div style={{display:"flex", justifyContent:"space-between", fontSize:"0.8rem", color:"#ccc", marginTop:"5px"}}>
                                <span>{event.date}</span>
                                <span style={{color:"#6a6aff", fontWeight:"bold"}}>
                                    {event.registrationCount || 0} Reg.
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
          </div>

          {/* RIGHT PANEL */}
          <div className="glass-card" style={{ flex: 2, maxHeight: "80vh", overflowY: "auto" }}>
            {!selectedEvent ? (
                <div style={{height:"100%", display:"flex", alignItems:"center", justifyContent:"center", color:"#aaa"}}>
                    <p>👈 Click an event to see who is coming.</p>
                </div>
            ) : (
                <>
                    <div style={{borderBottom:"1px solid rgba(255,255,255,0.1)", paddingBottom:"15px", marginBottom:"15px"}}>
                        <h2 style={{margin:0}}>{selectedEvent.title} - Details</h2>
                        <p style={{color:"#6a6aff"}}>Total Registered: {attendees.length}</p>
                    </div>

                    {loadingAttendees ? (
                        <p>Loading list...</p>
                    ) : attendees.length === 0 ? (
                        <p style={{textAlign:"center", color:"#aaa", marginTop:"30px"}}>No one has registered yet.</p>
                    ) : (
                        <table style={{width:"100%", borderCollapse:"collapse"}}>
                            <thead>
                                <tr style={{textAlign:"left", color:"#aaa", fontSize:"0.9rem"}}>
                                    <th style={{padding:"10px"}}>Name</th>
                                    <th style={{padding:"10px"}}>Email</th>
                                    <th style={{padding:"10px"}}>Role / Team</th>
                                    <th style={{padding:"10px"}}>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {attendees.map((person, idx) => {
                                    // 🚀 LOGIC FOR ROLE DISPLAY
                                    // If they have a specific Team Name, show that.
                                    // Otherwise, show their generic Role (e.g. Student)
                                    const displayRole = person.teamName ? person.teamName : person.role;
                                    const isTeam = person.teamName || (person.role && person.role.includes("Team"));

                                    return (
                                        <tr key={idx} style={{borderBottom:"1px solid rgba(255,255,255,0.05)"}}>
                                            <td style={{padding:"12px", display:"flex", alignItems:"center", gap:"10px"}}>
                                                <div style={{width:"30px", height:"30px", borderRadius:"50%", background:"#444", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"0.8rem"}}>
                                                    {person.name.charAt(0)}
                                                </div>
                                                {person.name}
                                            </td>
                                            <td style={{padding:"12px", color:"#ccc"}}>{person.email}</td>
                                            <td style={{padding:"12px"}}>
                                                <span style={{
                                                    padding:"4px 8px", 
                                                    borderRadius:"4px", 
                                                    // Blue for Teams, Grey for Students
                                                    background: isTeam ? "#6a6aff" : "rgba(255,255,255,0.1)", 
                                                    fontSize:"0.8rem"
                                                }}>
                                                    {displayRole}
                                                </span>
                                            </td>
                                            <td style={{padding:"12px", fontSize:"0.8rem", color:"#888"}}>
                                                {person.registeredAt?.seconds ? new Date(person.registeredAt.seconds * 1000).toLocaleDateString() : "N/A"}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}