import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { collection, query, where, orderBy, onSnapshot, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { getAuth } from "firebase/auth";
import { MessageSquare, VenetianMask, Star } from "lucide-react";
import "../styles/AdminFeedback.css"; // We can reuse the Admin CSS for the card layout

export default function SocietyFeedback() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mySocietyId, setMySocietyId] = useState(null);

  const auth = getAuth();
  const currentUser = auth.currentUser;

  // 1. Find the Head's Society ID
  useEffect(() => {
    const fetchSocietyId = async () => {
      if (!currentUser) return;
      
      // Check if they are the head of a society
      const q = query(collection(db, "societies"), where("headId", "==", currentUser.uid));
      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        setMySocietyId(snapshot.docs[0].id);
      } else {
        console.error("No society found for this Head.");
        setLoading(false);
      }
    };
    fetchSocietyId();
  }, [currentUser]);

  // 2. Fetch Feedback ONLY for this Society
  useEffect(() => {
    if (!mySocietyId) return;

    const q = query(
      collection(db, "reports"),
      where("societyId", "==", mySocietyId),
      where("type", "==", "Feedback"), // 🔒 HEADS ONLY SEE FEEDBACK, NOT REPORTS
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setFeedbacks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [mySocietyId]);

  return (
    <div className="feedback-wrapper">
      <Sidebar />
      <div className="feedback-main">
        <Topbar />
        
        <div className="feedback-content">
          <div className="feedback-header">
            <div>
              <h2>💬 Community Feedback</h2>
              <p>Anonymous suggestions and appreciation from students.</p>
            </div>
            <Star size={40} color="#6a6aff" style={{opacity:0.8}} />
          </div>

          {loading ? <p style={{textAlign:'center', color:'#666'}}>Loading feedback...</p> : feedbacks.length === 0 ? (
            <div style={{textAlign:'center', padding:'50px', color:'#555'}}>
                <h3>No feedback yet.</h3>
                <p>Encourage students to share their thoughts!</p>
            </div>
          ) : (
            <div className="reports-grid">
              {feedbacks.map((item) => (
                <div key={item.id} className="report-card type-feedback">
                    
                    {/* Header */}
                    <div className="card-header">
                        <div className="card-title">
                            <MessageSquare color="#6a6aff" size={20}/>
                            <div>
                                <h3>Student Feedback</h3>
                                <span className="timestamp">
                                    {item.createdAt?.seconds ? new Date(item.createdAt.seconds * 1000).toLocaleDateString() : "Just now"}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Message Body */}
                    <div className="message-box" style={{fontStyle:'normal'}}>
                        "{item.message}"
                    </div>

                    {/* Footer - Always Anonymous */}
                    <div className="reporter-info">
                        <div style={{
                            width:'30px', height:'30px', borderRadius:'50%', 
                            background: '#444', display:'flex', alignItems:'center', justifyContent:'center'
                        }}>
                             <VenetianMask size={16} color="#aaa"/>
                        </div>
                        <div>
                            <span style={{fontStyle:'italic', color:'#888'}}>Anonymous Student</span>
                        </div>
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