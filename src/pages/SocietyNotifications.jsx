import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar"; // ✅ FIX: Pointed to correct Sidebar
import Topbar from "../components/Topbar";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { 
  collection, 
  query, 
  where, 
  onSnapshot, // ✅ FIX: Real-time listener
  updateDoc, 
  doc,
  arrayUnion,
  orderBy
} from "firebase/firestore";
import { db } from "../firebase";
import { Send, Lock, CheckCircle, AlertTriangle } from "lucide-react"; 
// You can keep using TeamAnalytics.css or add the specific styles at the bottom
import "../styles/TeamAnalytics.css"; 

export default function SocietyNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // ✅ FIX: State object to handle inputs for MULTIPLE tickets separately
  // Format: { "notificationID_1": "text...", "notificationID_2": "text..." }
  const [replyTexts, setReplyTexts] = useState({}); 
  const [sendingState, setSendingState] = useState({}); // Track loading per ticket

  const navigate = useNavigate();

  useEffect(() => {
    const email = localStorage.getItem("verifiedEmail");
    
    if (!email) {
        navigate("/login");
        return;
    }

    // ✅ FIX: Real-time listener using onSnapshot
    const q = query(
      collection(db, "notifications"),
      where("recipientEmail", "==", email)
      // Note: You usually can't orderBy multiple fields easily without an index in Firebase.
      // We will sort in Javascript inside the listener.
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notifs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Sort: Active issues first, then by Last Updated
      notifs.sort((a, b) => {
         const timeA = a.lastUpdated?.seconds || 0;
         const timeB = b.lastUpdated?.seconds || 0;
         
         // If one is resolved/blocked and other is active, active comes first
         const isActiveA = a.status !== 'resolved' && a.status !== 'blocked';
         const isActiveB = b.status !== 'resolved' && b.status !== 'blocked';

         if (isActiveA && !isActiveB) return -1;
         if (!isActiveA && isActiveB) return 1;
         
         return timeB - timeA; // Newest first
      });

      setNotifications(notifs);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching real-time updates:", error);
      setLoading(false);
    });

    return () => unsubscribe(); // Cleanup listener on unmount
  }, [navigate]);

  const markAsRead = async (id, currentStatus) => {
    if (currentStatus) return; 
    try {
      const notifRef = doc(db, "notifications", id);
      await updateDoc(notifRef, { isRead: true });
    } catch (error) {
      console.error("Error marking read:", error);
    }
  };

  const handleInputChange = (id, text) => {
    setReplyTexts(prev => ({ ...prev, [id]: text }));
  };

  const sendReply = async (notificationId) => {
    const text = replyTexts[notificationId];
    if (!text || !text.trim()) return;

    // Set loading for THIS specific ticket
    setSendingState(prev => ({ ...prev, [notificationId]: true }));

    try {
      const notifRef = doc(db, "notifications", notificationId);
      
      const newMsg = {
        sender: "society",
        text: text,
        createdAt: new Date().toISOString() // ISO string is safer for arrays
      };

      await updateDoc(notifRef, {
        messages: arrayUnion(newMsg),
        lastUpdated: new Date(),
        status: "replied", // Updates status so Admin sees it
        isReadByAdmin: false // Flag for admin
      });

      // Clear input for THIS ticket
      setReplyTexts(prev => ({ ...prev, [notificationId]: "" }));
      
    } catch (error) {
      console.error("Error sending reply:", error);
      alert("Failed to send reply. Please try again.");
    } finally {
      setSendingState(prev => ({ ...prev, [notificationId]: false }));
    }
  };

  return (
    <div className="analytics-wrapper">
      <Sidebar />
      <div className="analytics-main">
        <Topbar />
        
        <div className="analytics-content fade-in" style={{paddingBottom: '50px'}}>
            <div className="analytics-header glass-card">
                <h2>📥 Society Inbox</h2>
                <p>Discussion threads with the Administration.</p>
            </div>

            {loading ? (
                <p className="loading">Syncing conversations...</p>
            ) : (
                <div className="notifications-list" style={{ marginTop: '20px' }}>
                    {notifications.length === 0 ? (
                        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
                            <h3>No Active Discussions</h3>
                            <p style={{color:'#aaa'}}>You have no notifications or open tickets from the admin.</p>
                        </div>
                    ) : (
                        notifications.map((note) => {
                            const isBlocked = note.status === 'blocked' || note.status === 'resolved';
                            
                            return (
                                <motion.div 
                                    layout
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    key={note.id}
                                    className="glass-card"
                                    style={{
                                        marginBottom: '20px',
                                        borderLeft: note.type === 'warning' ? '5px solid #ff4d4d' : '5px solid #4caf50',
                                        padding: '0', // Reset padding for inner layout
                                        overflow: 'hidden',
                                        opacity: isBlocked ? 0.85 : 1
                                    }}
                                    onClick={() => markAsRead(note.id, note.isRead)}
                                >
                                    {/* HEADER */}
                                    <div style={{ padding: '20px', background: 'rgba(255,255,255,0.03)', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                                        <div>
                                            <h3 style={{ margin: 0, fontSize:'1.1rem', color: note.type === 'warning' ? '#ff4d4d' : '#fff' }}>
                                                {note.type === 'warning' ? <AlertTriangle size={18} style={{verticalAlign:'text-bottom'}}/> : '📢'} {note.title}
                                            </h3>
                                            <small style={{color:'#888', marginLeft:'2px'}}>
                                                {note.lastUpdated?.toDate ? note.lastUpdated.toDate().toLocaleDateString() : 'Just now'}
                                            </small>
                                        </div>
                                        
                                        <div style={{display:'flex', gap:'10px', alignItems:'center'}}>
                                            {!note.isRead && <span className="badge" style={{ background: '#ff4d4d', fontSize:'0.7rem' }}>NEW</span>}
                                            
                                            {/* STATUS BADGE */}
                                            <span className="badge" 
                                                style={{ 
                                                    background: note.status === 'resolved' ? '#4caf50' : 
                                                                note.status === 'blocked' ? '#ff4d4d' : '#ffa502',
                                                    display: 'flex', alignItems: 'center', gap: '5px'
                                                }}>
                                                {note.status === 'blocked' && <Lock size={12}/>}
                                                {note.status === 'resolved' && <CheckCircle size={12}/>}
                                                {note.status.toUpperCase()}
                                            </span>
                                        </div>
                                    </div>
                                    
                                    {/* CHAT AREA */}
                                    <div style={{ padding: '20px', background: 'rgba(0,0,0,0.2)' }}>
                                        
                                        {/* Original Message (if Ticket) */}
                                        {note.message && !note.messages && (
                                            <div style={{ background: '#333', padding: '15px', borderRadius: '8px', marginBottom: '15px', border:'1px solid #444' }}>
                                                <small style={{color:'#aaa', display:'block', marginBottom:'5px'}}>Admin:</small>
                                                <p style={{margin:0, color:'#eee'}}>{note.message}</p>
                                            </div>
                                        )}

                                        {/* Chat History */}
                                        <div style={{display: 'flex', flexDirection: 'column', gap: '10px', maxHeight:'300px', overflowY:'auto', paddingRight:'5px'}}>
                                            {note.messages && note.messages.map((m, idx) => (
                                                <div key={idx} style={{
                                                    alignSelf: m.sender === 'society' ? 'flex-end' : 'flex-start',
                                                    maxWidth: '80%'
                                                }}>
                                                    <div style={{
                                                        background: m.sender === 'society' ? '#6a6aff' : '#333', 
                                                        color: 'white',
                                                        padding: '10px 14px',
                                                        borderRadius: '12px',
                                                        borderBottomRightRadius: m.sender === 'society' ? '2px' : '12px',
                                                        borderBottomLeftRadius: m.sender === 'society' ? '12px' : '2px',
                                                        fontSize: '0.95rem'
                                                    }}>
                                                        {m.text}
                                                    </div>
                                                    <small style={{
                                                        display:'block', 
                                                        textAlign: m.sender === 'society' ? 'right' : 'left',
                                                        fontSize: '0.7rem', color: '#666', marginTop: '3px'
                                                    }}>
                                                        {m.sender === 'society' ? 'You' : 'Admin'}
                                                    </small>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* INPUT AREA */}
                                    {isBlocked ? (
                                        <div style={{ padding: '15px', background: 'rgba(255, 77, 77, 0.1)', color: '#ff6b6b', textAlign: 'center', borderTop:'1px solid rgba(255, 77, 77, 0.2)' }}>
                                            <Lock size={16} style={{verticalAlign:'middle', marginRight:'8px'}} />
                                            <span>
                                                {note.status === 'blocked' 
                                                    ? "Admin has disabled replies for this conversation." 
                                                    : "This issue is marked as resolved."}
                                            </span>
                                        </div>
                                    ) : (
                                        <div style={{ padding: '15px', display: 'flex', gap: '10px', background:'rgba(255,255,255,0.02)', borderTop:'1px solid rgba(255,255,255,0.05)' }}>
                                            <input 
                                                type="text" 
                                                placeholder="Write a reply..."
                                                style={{ 
                                                    flex: 1, 
                                                    padding: '12px', 
                                                    borderRadius: '8px', 
                                                    border: '1px solid rgba(255,255,255,0.1)', 
                                                    background: 'rgba(0,0,0,0.3)', 
                                                    color: 'white',
                                                    outline: 'none'
                                                }}
                                                // ✅ FIX: Use dynamic state key
                                                value={replyTexts[note.id] || ""}
                                                onChange={(e) => handleInputChange(note.id, e.target.value)}
                                            />
                                            <button 
                                                onClick={() => sendReply(note.id)}
                                                disabled={sendingState[note.id] || !replyTexts[note.id]?.trim()}
                                                style={{
                                                    background: '#6a6aff',
                                                    color: 'white',
                                                    border: 'none',
                                                    borderRadius: '8px',
                                                    width: '50px',
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    opacity: (sendingState[note.id] || !replyTexts[note.id]?.trim()) ? 0.5 : 1
                                                }}
                                            >
                                                <Send size={18} />
                                            </button>
                                        </div>
                                    )}
                                </motion.div>
                            );
                        })
                    )}
                </div>
            )}
        </div>
      </div>
    </div>
  );
}