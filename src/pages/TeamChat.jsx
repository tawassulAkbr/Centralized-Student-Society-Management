import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom"; 
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  serverTimestamp, 
  doc, 
  getDoc 
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { db } from "../firebase";
import { Send, Users, MessageSquare, Info } from "lucide-react";
import "../styles/TeamChat.css"; 

export default function TeamChat() {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  
  // Team Data
  const [myTeamId, setMyTeamId] = useState(null);
  const [myTeamName, setMyTeamName] = useState("");
  const [loading, setLoading] = useState(true);

  const auth = getAuth();
  const currentUser = auth.currentUser;
  const navigate = useNavigate();
  const bottomRef = useRef(null);

  // 1. 🔍 Get User's Team Info
  useEffect(() => {
    const fetchUserTeam = async () => {
      if (!currentUser) return;
      try {
        const userDoc = await getDoc(doc(db, "users", currentUser.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          
          // Check if user has registered for a team
          if (data.teamId) {
            setMyTeamId(data.teamId);
            setMyTeamName(data.teamName || "My Team");
          }
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUserTeam();
  }, [currentUser]);

  // 2. 💬 Listen to THAT Team's Chat
  useEffect(() => {
    if (!myTeamId) return;

    // PATH: teams/{teamId}/messages
    const messagesRef = collection(db, "teams", myTeamId, "messages");
    const q = query(messagesRef, orderBy("createdAt", "asc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setMessages(msgs);
    });

    return () => unsubscribe();
  }, [myTeamId]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 🚀 Send Message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !myTeamId) return;

    try {
      await addDoc(collection(db, "teams", myTeamId, "messages"), {
        text: newMessage,
        senderId: currentUser.uid,
        senderName: currentUser.displayName || "Teammate",
        createdAt: serverTimestamp(),
      });
      setNewMessage("");
    } catch (error) {
      console.error("Error sending:", error);
    }
  };

  // 🚫 No Team State
  if (!loading && !myTeamId) {
      return (
          <div className="chat-layout">
              <Sidebar />
              <div className="chat-main error-state" style={{flex:1, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', color:'white'}}>
                  <Users size={60} color="#6a6aff" />
                  <h2 style={{marginTop:'20px'}}>No Active Team</h2>
                  <p style={{color:'#aaa', textAlign:'center', maxWidth:'400px'}}>
                      You haven't joined an event team yet. <br/>
                      Go to the <strong>Events</strong> page and "Register as Team" to start chatting.
                  </p>
                  <button onClick={() => navigate("/events")} style={{marginTop:'20px', padding:'10px 20px', background:'#6a6aff', color:'white', border:'none', borderRadius:'5px', cursor:'pointer'}}>
                      Go to Events
                  </button>
              </div>
          </div>
      );
  }

  return (
    <div className="chat-layout">
      <Sidebar />
      <div className="chat-interface">
        <Topbar />
        
        <div className="messenger-container">
          {/* Sidebar Area (Simplified for Single Team) */}
          <div className="channels-sidebar glass-panel">
            <div className="channels-header">
              <h3>💬 Team Workspace</h3>
            </div>
            <div className="channel-item active">
               <Users size={18} />
               <span>{myTeamName}</span>
            </div>
            <div style={{marginTop:'20px', padding:'15px', background:'rgba(255,255,255,0.05)', borderRadius:'8px', fontSize:'0.85rem', color:'#aaa'}}>
               <Info size={14} style={{marginBottom:'5px'}}/> <br/>
               This is a private secure chat for <strong>{myTeamName}</strong> members only.
            </div>
          </div>

          {/* Chat Area */}
          <div className="chat-window">
            <div className="chat-window-header">
               <h2>{myTeamName} Chat</h2>
            </div>

            <div className="messages-list">
              {messages.length === 0 ? (
                <div className="empty-chat">
                    <MessageSquare size={40} color="#444" />
                    <p>Start planning your event!</p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMe = msg.senderId === currentUser?.uid;
                  return (
                    <div key={msg.id} className={`message-row ${isMe ? "me" : "them"}`}>
                      {!isMe && <div className="avatar">{msg.senderName[0]}</div>}
                      <div className="message-content">
                        {!isMe && <span className="sender-name">{msg.senderName}</span>}
                        <div className="bubble">{msg.text}</div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            <form className="chat-input-area" onSubmit={handleSendMessage}>
              <input 
                type="text" 
                placeholder={`Message ${myTeamName}...`}
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
              />
              <button type="submit" disabled={!newMessage.trim()}><Send size={20}/></button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}