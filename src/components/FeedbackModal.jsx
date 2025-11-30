import React, { useState } from "react";
import { X, AlertTriangle, MessageSquare, Send } from "lucide-react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { getAuth } from "firebase/auth";

export default function FeedbackModal({ isOpen, onClose, societyId, societyName }) {
  const [type, setType] = useState("Feedback"); // "Feedback" or "Report"
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const auth = getAuth();

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return alert("Please write a message.");

    setSubmitting(true);
    try {
      const currentUser = auth.currentUser;
      const isReport = type === "Report"; // Check if it is a Report
      
      await addDoc(collection(db, "reports"), {
        societyId,
        societyName,
        type, 
        message,
        
        // 🔒 ANONYMITY LOGIC:
        // If Feedback -> Save as "anonymous"
        // If Report -> Save real User ID and Name
        submittedBy: isReport ? currentUser.uid : "anonymous",
        submittedByName: isReport ? (currentUser.displayName || "Student") : "Anonymous Student",
        submittedByEmail: isReport ? currentUser.email : "hidden",
        
        status: "Pending",
        createdAt: serverTimestamp(),
      });

      alert(isReport ? "Report submitted to Admin." : "Anonymous feedback sent.");
      setMessage("");
      onClose();
    } catch (error) {
      console.error("Error submitting:", error);
      alert("Failed to send. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // --- STYLES (Keep existing styles from previous response) ---
  // (I am re-including them here for completeness so you can copy-paste the whole file)
  const overlayStyle = {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)',
    zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center'
  };

  const modalStyle = {
    background: '#1a1a1a', padding: '25px', borderRadius: '16px',
    width: '90%', maxWidth: '500px', border: '1px solid #333',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
  };

  const headerStyle = {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: '10px', color: 'white'
  };

  const closeBtnStyle = { background: 'none', border: 'none', color: '#aaa', cursor: 'pointer' };

  const textareaStyle = {
    width: '100%', padding: '12px', borderRadius: '8px',
    background: 'rgba(255,255,255,0.05)', border: '1px solid #333',
    color: 'white', fontSize: '0.95rem', resize: 'vertical', marginTop: '10px'
  };

  const toggleContainerStyle = { display: 'flex', gap: '10px', marginBottom: '20px' };

  const toggleStyle = {
    flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #333',
    background: 'transparent', color: '#aaa', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
  };

  const activeToggleStyle = { ...toggleStyle, background: '#6a6aff', color: 'white', borderColor: '#6a6aff' };
  const activeReportStyle = { ...toggleStyle, background: '#ff4d4d', color: 'white', borderColor: '#ff4d4d' };

  const cancelBtnStyle = { padding: '10px 20px', borderRadius: '8px', border: 'none', background: '#333', color: 'white', cursor: 'pointer' };
  const submitBtnStyle = { padding: '10px 20px', borderRadius: '8px', border: 'none', background: 'white', color: 'black', fontWeight: 'bold', cursor: 'pointer', display:'flex', alignItems:'center', gap:'8px' };

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <div style={headerStyle}>
          <h3>{type === "Report" ? "⚠️ Report Society" : "💬 Send Feedback"}</h3>
          <button onClick={onClose} style={closeBtnStyle}><X size={20} /></button>
        </div>

        <p style={{color:'#aaa', fontSize:'0.9rem', marginBottom:'15px'}}>
          {type === "Report" 
            ? `Report ${societyName} for issues. Your identity WILL be visible to the Admin.`
            : `Send anonymous suggestions to ${societyName}. Your identity will be hidden.`
          }
        </p>

        <div style={toggleContainerStyle}>
          <button 
            style={type === "Feedback" ? activeToggleStyle : toggleStyle}
            onClick={() => setType("Feedback")}
          >
            <MessageSquare size={16} /> Feedback
          </button>
          <button 
            style={type === "Report" ? activeReportStyle : toggleStyle}
            onClick={() => setType("Report")}
          >
            <AlertTriangle size={16} /> Report
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <textarea
            placeholder={type === "Report" ? "Describe the violation..." : "Write your suggestion..."}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={5}
            style={textareaStyle}
            required
          />

          <div style={{display:'flex', justifyContent:'flex-end', gap:'10px', marginTop:'15px'}}>
            <button type="button" onClick={onClose} style={cancelBtnStyle}>Cancel</button>
            <button type="submit" disabled={submitting} style={submitBtnStyle}>
              {submitting ? "Sending..." : "Submit"} <Send size={16} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}