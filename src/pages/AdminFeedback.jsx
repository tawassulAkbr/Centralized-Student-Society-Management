import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { collection, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "../firebase";
import { AlertTriangle, MessageSquare, Trash2, CheckCircle, User, ShieldAlert, VenetianMask } from "lucide-react";
import "../styles/AdminFeedback.css"; 

export default function AdminFeedback() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "reports"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setReports(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleResolve = async (id) => {
    try { await updateDoc(doc(db, "reports", id), { status: "Resolved" }); } catch (error) { console.error(error); }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Delete this?")) return;
    try { await deleteDoc(doc(db, "reports", id)); } catch (error) { console.error(error); }
  };

  return (
    <div className="feedback-wrapper">
      <Sidebar />
      <div className="feedback-main">
        <Topbar />
        
        <div className="feedback-content">
          <div className="feedback-header">
            <div>
              <h2>🛡️ Feedback & Reports</h2>
              <p>Monitor community safety and student suggestions.</p>
            </div>
            <ShieldAlert size={40} color="#ff4d4d" style={{opacity:0.8}} />
          </div>

          <div className="feedback-stats">
              <div className="stat-box">
                  <span>Pending Issues</span>
                  <strong style={{color:'#ff4d4d'}}>{reports.filter(r => r.status !== "Resolved").length}</strong>
              </div>
              <div className="stat-box">
                  <span>Total Reports</span>
                  <strong>{reports.length}</strong>
              </div>
          </div>

          {loading ? <p style={{textAlign:'center', color:'#666'}}>Syncing...</p> : reports.length === 0 ? (
            <div style={{textAlign:'center', padding:'50px', color:'#555'}}>
                <h3>No issues found.</h3>
            </div>
          ) : (
            <div className="reports-grid">
              {reports.map((item) => {
                // 🔒 SAFETY CHECK: Force anonymity if type is Feedback
                // This ensures even old data is hidden from Admin view
                const isAnonymous = item.type === "Feedback" || item.submittedBy === "anonymous";

                return (
                  <div 
                      key={item.id} 
                      className={`report-card ${item.type === "Report" ? "type-report" : "type-feedback"} ${item.status === "Resolved" ? "is-resolved" : ""}`}
                  >
                      <div className="card-header">
                          <div className="card-title">
                              {item.type === "Report" ? <AlertTriangle color="#ff4d4d" size={20}/> : <MessageSquare color="#6a6aff" size={20}/>}
                              <div>
                                  <h3>{item.societyName}</h3>
                                  <span className="timestamp">
                                      {item.createdAt?.seconds ? new Date(item.createdAt.seconds * 1000).toLocaleString() : "Just now"}
                                  </span>
                              </div>
                          </div>
                          <span className={`status-badge ${item.status === "Resolved" ? "status-resolved" : "status-pending"}`}>
                              {item.status || "Pending"}
                          </span>
                      </div>

                      <div className="message-box">"{item.message}"</div>

                      {/* 🕵️‍♂️ REPORTER INFO */}
                      <div className="reporter-info">
                          <div style={{
                              width:'30px', height:'30px', borderRadius:'50%', 
                              background: isAnonymous ? '#444' : '#333', 
                              display:'flex', alignItems:'center', justifyContent:'center'
                          }}>
                               {isAnonymous ? <VenetianMask size={16} color="#aaa"/> : <User size={16} color="#aaa" />}
                          </div>
                          <div>
                              {isAnonymous ? (
                                  <span style={{fontStyle:'italic', color:'#888'}}>Anonymous Feedback</span>
                              ) : (
                                  <>
                                      Submitted by <br/>
                                      <strong>{item.submittedByName}</strong>
                                      {item.submittedByEmail !== 'hidden' && <span style={{display:'block', fontSize:'0.75rem', color:'#666'}}>{item.submittedByEmail}</span>}
                                  </>
                              )}
                          </div>
                      </div>

                      <div className="card-actions">
                          {item.status !== "Resolved" && (
                              <button onClick={() => handleResolve(item.id)} className="action-btn btn-resolve">
                                  <CheckCircle size={16}/> Resolve
                              </button>
                          )}
                          <button onClick={() => handleDelete(item.id)} className="action-btn btn-delete">
                              <Trash2 size={16}/> Delete
                          </button>
                      </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}