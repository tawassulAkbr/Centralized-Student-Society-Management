import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar.jsx";
import Topbar from "../components/Topbar.jsx";
import {
  addDoc,
  collection,
  query,
  where,
  getDocs,
  getDoc,
  doc,
  serverTimestamp
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { db } from "../firebase.js"; 
import "../styles/TeamAnalytics.css"; 

export default function EventProposal() {
  const navigate = useNavigate();
  const auth = getAuth();
  
  // 📝 Simplified State (No Budget)
  const [formData, setFormData] = useState({
    title: "",       // What is it
    date: "",        // When it will happen
    location: "",    // Where
    description: "", // What it is about
  });

  const [societyInfo, setSocietyInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  // 🔍 Fetch Society Info
  const fetchSocietyInfo = async (userId) => {
    try {
      // 1. Check Societies Collection
      const q = query(collection(db, "societies"), where("headId", "==", userId));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const societyDoc = querySnapshot.docs[0];
        setSocietyInfo({ id: societyDoc.id, ...societyDoc.data() });
        return;
      } 

      // 2. Fallback: Check User Profile
      const userDocRef = doc(db, "users", userId);
      const userDocSnap = await getDoc(userDocRef);

      if (userDocSnap.exists()) {
        const userData = userDocSnap.data();
        if (userData.societyName || userData.societyId) {
            setSocietyInfo({
                id: userData.societyId || "unknown_id",
                name: userData.societyName || "Unknown Society"
            });
            return;
        }
      }
      console.error("No society found for this user.");
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const user = auth.currentUser;
    if (user) fetchSocietyInfo(user.uid);
  }, [auth]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (!societyInfo) throw new Error("Society info missing.");

      await addDoc(collection(db, "event_proposals"), {
        ...formData,
        societyId: societyInfo.id,
        societyName: societyInfo.name || "Unknown Society",
        status: "Pending", // 👈 This is important for the Admin to see
        submittedBy: auth.currentUser.uid,
        submittedAt: serverTimestamp(),
      });

      setMessage({ text: "Proposal submitted to Admin!", type: "success" });
      setFormData({ title: "", date: "", location: "", description: "" });

    } catch (error) {
      setMessage({ text: "Error submitting.", type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  // Styles
  const inputStyle = { padding: "12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.05)", color: "white", width: "100%", marginBottom: "15px" };

  return (
    <div className="analytics-wrapper">
      <Sidebar />
      <div className="analytics-main">
        <Topbar />
        
        <div className="analytics-content" style={{ padding: "2rem" }}>
          <div className="glass-card" style={{ maxWidth: "600px", margin: "0 auto", padding: "2rem" }}>
            <h2>📝 New Event Proposal</h2>
            <p style={{ color: "#aaa", marginBottom: "20px" }}>
               {societyInfo ? `For: ${societyInfo.name}` : "Loading society..."}
            </p>

            {message.text && <div style={{ color: message.type === "success" ? "#4caf50" : "red", marginBottom: "10px" }}>{message.text}</div>}

            <form onSubmit={handleSubmit}>
              
              <label style={{color:"#ddd"}}>Event Title (What is it?)</label>
              <input type="text" name="title" value={formData.title} onChange={handleChange} required style={inputStyle} placeholder="e.g. Coding BootCamp"/>

              <label style={{color:"#ddd"}}>Date (When is it?)</label>
              <input type="date" name="date" value={formData.date} onChange={handleChange} required style={inputStyle} />

              <label style={{color:"#ddd"}}>Location</label>
              <input type="text" name="location" value={formData.location} onChange={handleChange} required style={inputStyle} placeholder="e.g. Auditorium"/>

              <label style={{color:"#ddd"}}>Description (What is it about?)</label>
              <textarea name="description" value={formData.description} onChange={handleChange} required rows="4" style={inputStyle} placeholder="Details about the event..."/>

              <button type="submit" disabled={submitting || loading} style={{ width: "100%", padding: "12px", background: "#6a6aff", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" }}>
                {submitting ? "Sending..." : "Submit Proposal"}
              </button>

            </form>
          </div>
        </div>
      </div>
    </div>
  );
}