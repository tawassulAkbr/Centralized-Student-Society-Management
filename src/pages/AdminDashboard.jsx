import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar.jsx";
import Topbar from "../components/Topbar.jsx";
import { 
  collection, 
  getDocs, 
  query, 
  where, 
  doc, 
  updateDoc, 
  deleteDoc, 
  addDoc, 
  arrayUnion 
} from "firebase/firestore";
import { db } from "../firebase.js";
import { useAuth } from "../components/authContext"; 
import "../styles/TeamAnalytics.css";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth(); 

  // ---- STATE ----
  const [activeTab, setActiveTab] = useState("overview"); 
  
  // Data Lists
  const [allUsers, setAllUsers] = useState([]);
  const [pendingSocieties, setPendingSocieties] = useState([]);
  const [approvedSocieties, setApprovedSocieties] = useState([]); 
  const [pendingEvents, setPendingEvents] = useState([]); 
  const [adminMessages, setAdminMessages] = useState([]); 
  
  // Metrics
  const [totalSocieties, setTotalSocieties] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);

  // Warning Modal State (Active Societies)
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [selectedSociety, setSelectedSociety] = useState(null);
  const [warningMessage, setWarningMessage] = useState("");

  // Society Request Review Modal (Pending Societies)
  const [showSocietyRequestModal, setShowSocietyRequestModal] = useState(false);
  const [selectedSocietyRequest, setSelectedSocietyRequest] = useState(null);

  // Event Review Modal State (Events)
  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [adminFeedback, setAdminFeedback] = useState("");

  // Chat Reply State
  const [replyText, setReplyText] = useState("");
  const [activeThreadId, setActiveThreadId] = useState(null);

  // ---- 1. SECURITY CHECK ----
  useEffect(() => {
    if (authLoading) return;
    const gatePassed = localStorage.getItem("securityVerified");

    if (!user || gatePassed !== "true") {
      console.warn("Unauthorized: Missing DB Session or Security Gate Pass");
      navigate("/login");
      return;
    }

    fetchDashboardData();
  }, [user, authLoading, navigate]);

  // ---- 2. FETCH DATA ----
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      console.log("Fetching Admin Data...");

      // A. Fetch Users
      const userSnap = await getDocs(collection(db, "users"));
      const usersList = userSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      setAllUsers(usersList);
      setTotalUsers(userSnap.size);

      // B. Fetch Societies
      const socSnap = await getDocs(collection(db, "societies"));
      setTotalSocieties(socSnap.size);
      const socList = socSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      setPendingSocieties(socList.filter(s => s.status === "pending"));
      setApprovedSocieties(socList.filter(s => s.status === "approved"));

      // C. Fetch Events
      const eventQ = query(collection(db, "event_proposals"), where("status", "==", "pending_approval"));
      const eventSnap = await getDocs(eventQ);
      setPendingEvents(eventSnap.docs.map(d => ({ id: d.id, ...d.data() })));

      // D. Fetch Active Warnings/Chats
      const msgQ = query(collection(db, "notifications"), where("type", "==", "warning"));
      const msgSnap = await getDocs(msgQ);
      const msgs = msgSnap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .filter(m => m.status !== "resolved");
      
      msgs.sort((a, b) => (b.lastUpdated?.seconds || 0) - (a.lastUpdated?.seconds || 0));
      setAdminMessages(msgs);

    } catch (err) {
      console.error("FETCH ERROR:", err);
    } finally {
      setLoading(false);
    }
  };

  // ---- 3. ACTIONS ----

  const getSocietyName = (id) => {
    const soc = approvedSocieties.find(s => s.id === id);
    return soc ? soc.name : "Unknown Society";
  };

  // --- SOCIETY ACTIONS ---
  
  const openWarningModal = (society) => {
    setSelectedSociety(society);
    setWarningMessage("");
    setShowWarningModal(true);
  };

  const openSocietyRequestModal = (society) => {
    setSelectedSocietyRequest(society);
    setShowSocietyRequestModal(true);
  };

  const sendWarningLetter = async () => {
    if (!warningMessage.trim()) return alert("Please write a message.");
    try {
      const newMsg = { sender: "admin", text: warningMessage, createdAt: new Date() };
      await addDoc(collection(db, "notifications"), {
        recipientId: selectedSociety.id, 
        recipientEmail: selectedSociety.presidentEmail,
        type: "warning",
        title: "Official Warning from Admin",
        messages: [newMsg],
        lastUpdated: new Date(),
        isRead: false,
        status: "sent" 
      });
      alert(`Warning sent to ${selectedSociety.name}`);
      setShowWarningModal(false);
      fetchDashboardData();
    } catch (error) { console.error(error); }
  };

  const sendAdminReply = async (notificationId) => {
    if (!replyText.trim()) return;
    try {
      const msgRef = doc(db, "notifications", notificationId);
      const newMsg = { sender: "admin", text: replyText, createdAt: new Date() };
      await updateDoc(msgRef, {
        messages: arrayUnion(newMsg),
        lastUpdated: new Date(),
        status: "admin_replied"
      });
      setReplyText("");
      fetchDashboardData(); 
    } catch (error) { console.error(error); }
  };

  const resolveMessage = async (id) => {
    if (!window.confirm("Mark resolved?")) return;
    try {
      await updateDoc(doc(db, "notifications", id), { status: "resolved" });
      setAdminMessages(prev => prev.filter(m => m.id !== id));
    } catch (error) { console.error(error); }
  };

  const deleteSociety = async (id) => {
    if (!window.confirm("Permanently delete society?")) return;
    try {
      await deleteDoc(doc(db, "societies", id)); 
      fetchDashboardData();
    } catch (error) { console.error(error); }
  };

  // APPROVE LOGIC
  const approveSociety = async (society) => {
    try { 
        await updateDoc(doc(db, "societies", society.id), { status: "approved" }); 
        
        await addDoc(collection(db, "notifications"), {
            recipientId: society.presidentId || society.createdBy,
            type: "success", 
            title: "Approval Notification: Registration Complete",
            message: `Dear ${society.presidentName || 'President'},\n\nWe are pleased to inform you that your request to register "${society.name}" has been approved by the administration.\n\nYou may now log in to your account and access the full suite of Sociosphere features to manage your society.\n\nRegards,\nThe Sociosphere Team`,
            createdAt: new Date(),
            isRead: false
        });

        setShowSocietyRequestModal(false); 
        fetchDashboardData(); 
    } 
    catch (e) { console.error(e); }
  }

  // REJECT LOGIC
  const rejectSociety = async (society) => {
    if(window.confirm("Are you sure you want to reject this request?")) {
        try { 
            await addDoc(collection(db, "notifications"), {
                recipientId: society.presidentId || society.createdBy,
                type: "error",
                title: "Update Regarding Your Society Registration",
                message: `Dear ${society.presidentName || 'President'},\n\nThank you for your interest in joining Sociosphere.\n\nAfter carefully reviewing your application for "${society.name}", we regret to inform you that your registration request was not approved at this time.\n\nIf you believe this decision was made in error, please contact support.\n\nRegards,\nThe Sociosphere Team`,
                createdAt: new Date(),
                isRead: false
            });

            await deleteDoc(doc(db, "societies", society.id)); 
            setShowSocietyRequestModal(false); 
            fetchDashboardData(); 
        } 
        catch (e) { console.error(e); }
    }
  }

  // --- EVENT ACTIONS ---
  
  const openEventModal = (event) => {
      setSelectedEvent(event);
      setAdminFeedback(""); 
      setShowEventModal(true);
  }

  const approveEvent = async () => {
      if (!selectedEvent) return;
      try {
        await updateDoc(doc(db, "event_proposals", selectedEvent.id), { 
            status: "approved",
            adminDecisionDate: new Date(),
            adminFeedback: adminFeedback || "Approved"
        });
        
        await addDoc(collection(db, "notifications"), {
            recipientId: selectedEvent.presidentId,
            type: "info",
            title: "Event Approved",
            message: `Your event "${selectedEvent.title}" has been approved.`,
            createdAt: new Date(),
            isRead: false
        });

        setShowEventModal(false);
        fetchDashboardData();
      } catch (e) { console.error(e); }
  }

  const rejectEvent = async () => {
      if (!selectedEvent) return;
      if (!adminFeedback.trim()) return alert("Please provide a reason for rejection.");

      try {
        await updateDoc(doc(db, "event_proposals", selectedEvent.id), { 
            status: "rejected",
            rejectionReason: adminFeedback,
            adminDecisionDate: new Date()
        });

        await addDoc(collection(db, "notifications"), {
            recipientId: selectedEvent.presidentId,
            type: "error",
            title: "Event Rejected",
            message: `Your event "${selectedEvent.title}" was rejected. Reason: ${adminFeedback}`,
            createdAt: new Date(),
            isRead: false
        });

        setShowEventModal(false);
        fetchDashboardData();
      } catch (e) { console.error(e); }
  }

  const startEventDiscussion = async () => {
      if (!selectedEvent) return;
      if (!adminFeedback.trim()) return alert("Please write a message to start the discussion.");

      try {
        const newMsg = { sender: "admin", text: adminFeedback, createdAt: new Date() };
        
        await addDoc(collection(db, "notifications"), {
            recipientId: selectedEvent.presidentId, 
            recipientEmail: selectedEvent.presidentEmail,
            type: "warning", 
            title: `Discussion: ${selectedEvent.title}`,
            messages: [newMsg],
            lastUpdated: new Date(),
            isRead: false,
            status: "admin_started" 
        });

        alert("Discussion started! Check your Inbox tab to continue the conversation.");
        setShowEventModal(false);
        fetchDashboardData(); 
      } catch (e) { console.error(e); }
  }


  if (loading || authLoading) {
    return (
      <div className="analytics-wrapper" style={{display:'flex', justifyContent:'center', alignItems:'center'}}>
        <p className="loading">Loading Admin Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="analytics-wrapper">
      <Sidebar />
      <div className="analytics-main">
        <Topbar />
        
        {/* Main Content pushed down to avoid overlap */}
        <div className="analytics-content fade-in" style={{ marginTop: '80px' }}>
          
          <div className="analytics-header glassy">
            <h2>Admin Control Panel</h2>
            <div className="tab-buttons" style={{marginTop:'20px'}}>
                <button onClick={() => setActiveTab('overview')} style={{marginRight:'10px', padding:'10px', background: activeTab==='overview'?'#6a6aff':''}}>Overview</button>
                <button onClick={() => setActiveTab('inbox')} style={{marginRight:'10px', padding:'10px', background: activeTab==='inbox'?'#6a6aff':''}}>Inbox ({adminMessages.length})</button>
                <button onClick={() => setActiveTab('societies')} style={{marginRight:'10px', padding:'10px', background: activeTab==='societies'?'#6a6aff':''}}>Manage Societies</button>
                <button onClick={() => setActiveTab('events')} style={{marginRight:'10px', padding:'10px', background: activeTab==='events'?'#6a6aff':''}}>Events ({pendingEvents.length})</button>
                <button onClick={() => setActiveTab('users')} style={{padding:'10px', background: activeTab==='users'?'#6a6aff':''}}>Users</button>
            </div>
          </div>

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
              <div className="stats-grid" style={{marginTop:'20px', display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:'20px'}}>
                  <div className="stat-card glassy" style={{padding:'20px'}}><h3>Issues</h3><h1 style={{color:'#f59e0b'}}>{adminMessages.length}</h1></div>
                  <div className="stat-card glassy" style={{padding:'20px'}}><h3>Societies</h3><h1>{totalSocieties}</h1></div>
                  <div className="stat-card glassy" style={{padding:'20px'}}><h3>Pending Events</h3><h1>{pendingEvents.length}</h1></div>
              </div>
          )}

          {/* INBOX TAB */}
          {activeTab === 'inbox' && (
             <div className="glassy" style={{marginTop:'20px', padding:'20px'}}>
                <h3>Active Disputes & Discussions</h3>
                {adminMessages.length === 0 ? <p style={{color:'#aaa'}}>No active threads.</p> : (
                    <div style={{display:'flex', flexDirection:'column', gap:'20px'}}>
                        {adminMessages.map((msg) => (
                            <div key={msg.id} style={{background:'rgba(255,255,255,0.05)', padding:'15px', borderRadius:'8px', borderLeft:'4px solid #f59e0b'}}>
                                <div style={{display:'flex', justifyContent:'space-between', marginBottom:'10px'}}>
                                    <h4>{msg.title || `Target: ${getSocietyName(msg.recipientId)}`}</h4>
                                    <button className="approve-btn" style={{fontSize:'0.8rem'}} onClick={() => resolveMessage(msg.id)}>✔ Mark Resolved</button>
                                </div>
                                <div style={{maxHeight:'200px', overflowY:'auto', background:'rgba(0,0,0,0.3)', padding:'10px', borderRadius:'5px', marginBottom:'10px'}}>
                                    {msg.messages && msg.messages.map((m, idx) => (
                                        <div key={idx} style={{textAlign: m.sender === 'admin' ? 'right' : 'left', margin: '5px 0'}}>
                                            <span style={{background: m.sender === 'admin' ? '#6a6aff' : '#444', padding: '5px 10px', borderRadius: '5px', fontSize:'0.9rem', display:'inline-block'}}>
                                                {m.text}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                                <div style={{display:'flex', gap:'10px'}}>
                                    <input type="text" placeholder="Reply..." style={{flex:1, padding:'8px', borderRadius:'4px', border:'none', background:'#333', color:'white'}} onChange={(e) => { setActiveThreadId(msg.id); setReplyText(e.target.value); }} />
                                    <button className="approve-btn" onClick={() => sendAdminReply(msg.id)} disabled={!replyText || activeThreadId !== msg.id}>Reply</button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
             </div>
          )}

           {/* MANAGE SOCIETIES TAB */}
           {activeTab === 'societies' && (
              <div className="glassy" style={{marginTop:'20px', padding:'20px'}}>
                  <h3>Active Societies</h3>
                  <div className="societies-table">
                    <table>
                        <thead><tr><th>Name</th><th>President</th><th>Email</th><th>Actions</th></tr></thead>
                        <tbody>
                            {approvedSocieties.map(s => (
                                <tr key={s.id}>
                                    <td>{s.name}</td>
                                    <td>{s.presidentName}</td>
                                    <td style={{fontSize:'0.9rem', color:'#aaa'}}>{s.presidentEmail}</td>
                                    <td><button className="approve-btn" style={{background:'#f59e0b', color:'black'}} onClick={() => openWarningModal(s)}>⚠ Warn</button> <button className="reject-btn" onClick={() => deleteSociety(s.id)}>Delete</button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                  </div>

                  <h3 style={{marginTop:'30px'}}>Pending Requests</h3>
                  <div className="societies-table">
                     <table>
                        <tbody>
                            {pendingSocieties.map(s => (
                                <tr key={s.id}>
                                    <td>{s.name}</td>
                                    <td>
                                        <button className="approve-btn" onClick={() => openSocietyRequestModal(s)}>Review Application</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                     </table>
                  </div>
              </div>
          )}

           {/* EVENTS TAB */}
           {activeTab === 'events' && (
              <div className="glassy" style={{marginTop:'20px', padding:'20px'}}>
                  <h3>Pending Event Proposals</h3>
                  {pendingEvents.length === 0 ? <p>No pending events.</p> : (
                      <div className="societies-table">
                          <table>
                              <thead>
                                  <tr><th>Event</th><th>Society</th><th>Date</th><th>Actions</th></tr>
                              </thead>
                              <tbody>
                                  {pendingEvents.map(e => (
                                      <tr key={e.id}>
                                          <td>{e.title}</td>
                                          <td>{e.societyName}</td>
                                          <td>{e.date}</td>
                                          <td>
                                              <button className="approve-btn" onClick={() => openEventModal(e)}>Review / Discuss</button>
                                          </td>
                                      </tr>
                                  ))}
                              </tbody>
                          </table>
                      </div>
                  )}
              </div>
          )}

           {/* USERS TAB - UPDATED WITH TABLE STYLE */}
           {activeTab === 'users' && (
              <div className="glassy" style={{marginTop:'20px', padding:'20px'}}>
                  <h3>Users Directory</h3>
                  <div className="societies-table">
                    <table>
                        <thead>
                            <tr>
                                <th>Email</th>
                                <th>Role</th>
                                <th>User ID</th>
                            </tr>
                        </thead>
                        <tbody>
                            {allUsers.map(u => (
                                <tr key={u.id}>
                                    <td>{u.email}</td>
                                    <td>
                                        <span style={{
                                            padding: '4px 8px', 
                                            borderRadius: '4px', 
                                            background: u.role === 'admin' ? '#f59e0b' : 'rgba(255,255,255,0.1)',
                                            color: u.role === 'admin' ? 'black' : 'white',
                                            fontSize: '0.85rem'
                                        }}>
                                            {u.role || 'User'}
                                        </span>
                                    </td>
                                    <td style={{color:'#666', fontSize:'0.8rem'}}>{u.id}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                  </div>
              </div>
          )}

        </div>
      </div>

      {/* WARNING MODAL (SOCIETIES) */}
      {showWarningModal && (
        <div style={modalStyle}>
            <div style={modalContentStyle}>
                <h3>⚠ Warning: {selectedSociety?.name}</h3>
                <textarea rows="5" placeholder="Violation details..." style={textareaStyle} value={warningMessage} onChange={(e) => setWarningMessage(e.target.value)} />
                <div style={modalActionsStyle}>
                    <button className="reject-btn" onClick={() => setShowWarningModal(false)}>Cancel</button>
                    <button className="approve-btn" style={{background:'#f59e0b', color:'black'}} onClick={sendWarningLetter}>Send</button>
                </div>
            </div>
        </div>
      )}

      {/* SOCIETY REQUEST REVIEW MODAL */}
      {showSocietyRequestModal && selectedSocietyRequest && (
        <div style={modalStyle}>
            <div style={{...modalContentStyle, width:'600px'}}>
                <h3 style={{borderBottom:'1px solid #444', paddingBottom:'10px', marginBottom:'15px'}}>Review Registration: {selectedSocietyRequest.name}</h3>
                
                <div style={{background:'#222', padding:'15px', borderRadius:'8px', marginBottom:'20px'}}>
                    <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px', marginBottom:'15px'}}>
                        <div><strong>President:</strong> {selectedSocietyRequest.presidentName}</div>
                        <div><strong>Category:</strong> {selectedSocietyRequest.category || 'General'}</div>
                        <div style={{gridColumn:'span 2'}}><strong>Email:</strong> {selectedSocietyRequest.presidentEmail}</div>
                    </div>
                    
                    <label style={{color:'#aaa', fontSize:'0.85rem'}}><strong>Society Description:</strong></label>
                    <div style={{background:'rgba(255,255,255,0.05)', padding:'12px', borderRadius:'6px', marginTop:'5px', lineHeight:'1.5', minHeight:'80px', maxHeight:'300px', overflowY:'auto'}}>
                        {selectedSocietyRequest.description || "No description provided."}
                    </div>
                </div>

                <div style={modalActionsStyle}>
                    <button className="reject-btn" style={{marginRight:'auto', background:'#555'}} onClick={() => setShowSocietyRequestModal(false)}>Close</button>
                    
                    <button className="reject-btn" style={{marginRight:'10px'}} onClick={() => rejectSociety(selectedSocietyRequest)}>Reject Request</button>
                    
                    <button className="approve-btn" onClick={() => approveSociety(selectedSocietyRequest)}>Approve Society</button>
                </div>
            </div>
        </div>
      )}

      {/* EVENT REVIEW MODAL */}
      {showEventModal && selectedEvent && (
        <div style={modalStyle}>
            <div style={{...modalContentStyle, width:'600px'}}>
                <h3 style={{borderBottom:'1px solid #444', paddingBottom:'10px'}}>Review: {selectedEvent.title}</h3>
                
                <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px', marginBottom:'15px', background:'#222', padding:'10px', borderRadius:'8px'}}>
                    <div><strong>Society:</strong> {selectedEvent.societyName}</div>
                    <div><strong>Date:</strong> {selectedEvent.date} @ {selectedEvent.time}</div>
                    <div><strong>Venue:</strong> {selectedEvent.venue}</div>
                    <div><strong>Budget:</strong> {selectedEvent.budget || 'N/A'}</div>
                    <div style={{gridColumn:'span 2'}}><strong>Description:</strong><p style={{margin:'5px 0', fontSize:'0.9rem', color:'#ccc'}}>{selectedEvent.description}</p></div>
                </div>

                <label><strong>Admin Feedback / Rejection Reason:</strong></label>
                <textarea 
                    rows="3" 
                    placeholder="E.g., Budget too high, Date conflict, or general feedback..." 
                    style={textareaStyle} 
                    value={adminFeedback} 
                    onChange={(e) => setAdminFeedback(e.target.value)} 
                />

                <div style={modalActionsStyle}>
                    <button className="reject-btn" style={{marginRight:'auto', background:'#555'}} onClick={() => setShowEventModal(false)}>Close</button>
                    
                    <button 
                        className="approve-btn" 
                        style={{background:'#3b82f6', marginRight:'5px'}} 
                        onClick={startEventDiscussion}
                    >
                        💬 Start Discussion
                    </button>

                    <button className="reject-btn" style={{marginRight:'5px'}} onClick={rejectEvent}>Reject</button>
                    
                    <button className="approve-btn" onClick={approveEvent}>Approve</button>
                </div>
            </div>
        </div>
      )}

    </div>
  );
}

// Simple Styles for Modals
const modalStyle = { position:'fixed', top:0, left:0, right:0, bottom:0, background:'rgba(0,0,0,0.8)', display:'flex', justifyContent:'center', alignItems:'center', zIndex:1000 };
const modalContentStyle = { background:'#1e1e2f', padding:'30px', borderRadius:'12px', width:'500px', maxWidth:'90%', border:'1px solid #333' };
const textareaStyle = { width:'100%', padding:'10px', background:'#2b2b40', color:'white', border:'1px solid #444', borderRadius:'5px', marginTop:'5px', marginBottom:'15px' };
const modalActionsStyle = { marginTop:'10px', display:'flex', justifyContent:'flex-end', gap:'10px' };