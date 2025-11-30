import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar"; 
import Topbar from "../components/Topbar";
import { 
  collection, 
  query, 
  onSnapshot, 
  deleteDoc, // Imported deleteDoc
  doc, 
  updateDoc,
  orderBy 
} from "firebase/firestore";
import { db } from "../firebase";
import { CheckCircle, XCircle, Calendar, MapPin, Trash2 } from "lucide-react"; 
import "../styles/TeamAnalytics.css"; 

export default function EventManager() {
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Show ALL events so Admin can moderate them
    const q = query(collection(db, "event_proposals"), orderBy("submittedAt", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setProposals(fetchedData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching proposals:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // ✅ Approve (Just marks it as official)
  const handleApprove = async (id) => {
    try {
      await updateDoc(doc(db, "event_proposals", id), { status: "Approved" });
    } catch (error) {
      console.error("Error approving:", error);
    }
  };

  // 🗑️ DELETE / REJECT (Removes it from Student Page instantly)
  const handleDelete = async (id) => {
    if(!window.confirm("Delete this event? It will be removed from the Student page.")) return;
    try {
      await deleteDoc(doc(db, "event_proposals", id));
    } catch (error) {
      console.error("Error deleting:", error);
    }
  };

  return (
    <div className="analytics-wrapper">
      <Sidebar /> 
      <div className="analytics-main">
        <Topbar />
        
        <div className="analytics-content" style={{ padding: "2rem" }}>
          <div className="glass-card" style={{ marginBottom: "20px" }}>
             <h2>🛡️ Live Event Moderation</h2>
             <p>Events below are visible to students. Delete them to remove them.</p>
          </div>

          {loading ? (
            <p style={{color:"white"}}>Loading...</p>
          ) : (
            <div style={{ display: "grid", gap: "20px" }}>
              {proposals.map((item) => (
                <div key={item.id} className="glass-card" 
                     style={{ 
                       borderLeft: item.status === "Approved" ? "5px solid #4caf50" : "5px solid #ffa502",
                       padding: "20px"
                     }}>
                  
                  <div style={{display:"flex", justifyContent:"space-between"}}>
                      <h3>{item.title} <span style={{fontSize:"0.8rem", color:"#aaa"}}>({item.societyName})</span></h3>
                      <span style={{
                          color: item.status === "Approved" ? "#4caf50" : "#ffa502",
                          fontWeight: "bold"
                      }}>
                          {item.status.toUpperCase()}
                      </span>
                  </div>

                  <div style={{ margin: "10px 0", color: "#ddd", display: "flex", gap: "20px" }}>
                    <span>📅 {item.date}</span>
                    <span>📍 {item.location}</span>
                  </div>
                  <p style={{color:"#bbb", fontSize:"0.9rem"}}>{item.description}</p>

                  <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
                    {/* Approve Button (Optional since it's already visible) */}
                    {item.status !== "Approved" && (
                        <button 
                            onClick={() => handleApprove(item.id)}
                            style={{ padding: "8px 15px", background: "#4caf50", border: "none", borderRadius: "5px", color: "white", cursor: "pointer", display:"flex", alignItems:"center", gap:"5px" }}
                        >
                            <CheckCircle size={16} /> Mark Verified
                        </button>
                    )}

                    {/* DELETE BUTTON */}
                    <button 
                        onClick={() => handleDelete(item.id)}
                        style={{ padding: "8px 15px", background: "#ff4d4d", border: "none", borderRadius: "5px", color: "white", cursor: "pointer", display:"flex", alignItems:"center", gap:"5px" }}
                    >
                        <Trash2 size={16} /> Delete / Reject
                    </button>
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