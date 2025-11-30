import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  updateDoc, 
  doc,
  getDoc,
  arrayUnion
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { db } from "../firebase";
import { UserPlus, Trash2, Search, ShieldCheck, Briefcase } from "lucide-react";
import "../styles/TeamAnalytics.css"; // Using existing styles

export default function TeamManagement() {
  // State
  const [mySociety, setMySociety] = useState(null);
  const [teamMembers, setTeamMembers] = useState([]);
  const [searchEmail, setSearchEmail] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [selectedRole, setSelectedRole] = useState("Media Team");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const auth = getAuth();
  const currentUser = auth.currentUser;

  // 1. 🔍 Fetch Society Head's Info & Society ID
  useEffect(() => {
    const fetchMySociety = async () => {
      if (!currentUser) return;

      try {
        // Strategy 1: Check 'societies' collection
        const q = query(collection(db, "societies"), where("headId", "==", currentUser.uid));
        const snapshot = await getDocs(q);

        if (!snapshot.empty) {
          const data = snapshot.docs[0].data();
          setMySociety({ id: snapshot.docs[0].id, ...data });
        } else {
          // Strategy 2: Check User Profile fallback
          const userDoc = await getDoc(doc(db, "users", currentUser.uid));
          if (userDoc.exists()) {
             const userData = userDoc.data();
             if (userData.societyId) {
                setMySociety({ 
                    id: userData.societyId, 
                    name: userData.societyName || "My Society" 
                });
             }
          }
        }
      } catch (error) {
        console.error("Error fetching society:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMySociety();
  }, [currentUser]);

  // 2. 📋 Fetch Current Team Members
  useEffect(() => {
    if (!mySociety?.id) return;

    const fetchTeam = async () => {
      try {
        // Find users who have this societyId AND a team role
        const q = query(
            collection(db, "users"), 
            where("societyId", "==", mySociety.id)
        );
        const snapshot = await getDocs(q);
        
        // Filter locally to ensure they are team members (not just students if logic changes)
        const members = snapshot.docs
            .map(d => ({ id: d.id, ...d.data() }))
            .filter(user => user.role.toLowerCase().includes("team"));

        setTeamMembers(members);
      } catch (error) {
        console.error("Error fetching team:", error);
      }
    };

    fetchTeam();
  }, [mySociety, processing]); // Re-fetch after updates

  // 3. 🔎 Search for a Student to Add
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchEmail.trim()) return;

    try {
        const q = query(collection(db, "users"), where("email", "==", searchEmail));
        const snapshot = await getDocs(q);

        if (!snapshot.empty) {
            setSearchResult({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() });
        } else {
            alert("User not found. Ask them to sign up as a Student first.");
            setSearchResult(null);
        }
    } catch (error) {
        console.error("Search error:", error);
    }
  };

  // 4. ✨ Promote User to Team Member
  const addMember = async () => {
    if (!searchResult || !mySociety) return;
    setProcessing(true);

    try {
        const userRef = doc(db, "users", searchResult.id);
        
        // UPDATE THE USER'S PROFILE WITH THE MISSING DATA
        await updateDoc(userRef, {
            role: selectedRole, // e.g. "Media Team"
            teamName: selectedRole, // Used for Chat Channel
            societyId: mySociety.id, // 👈 CRITICAL: This fixes the chat error
            societyName: mySociety.name
        });

        alert(`${searchResult.name} has been added to the ${selectedRole}!`);
        setSearchResult(null);
        setSearchEmail("");
    } catch (error) {
        console.error("Error adding member:", error);
        alert("Failed to update user role.");
    } finally {
        setProcessing(false);
    }
  };

  // 5. 🗑️ Remove Member (Downgrade to Student)
  const removeMember = async (userId) => {
    if(!window.confirm("Remove this member? They will lose access to Team Chat.")) return;
    setProcessing(true);

    try {
        const userRef = doc(db, "users", userId);
        await updateDoc(userRef, {
            role: "Student",
            teamName: "", // Clear team name
            societyId: "", // Remove link to society
            societyName: ""
        });
    } catch (error) {
        console.error("Error removing member:", error);
    } finally {
        setProcessing(false);
    }
  };

  return (
    <div className="analytics-wrapper">
      <Sidebar />
      <div className="analytics-main">
        <Topbar />
        
        <div className="analytics-content" style={{ padding: "2rem" }}>
            
            {/* Header */}
            <div className="glass-card" style={{ marginBottom: "20px" }}>
                <h2>🛡️ Team Management</h2>
                <p>Add students to your society team to give them access to <strong>Team Chat</strong> and Management tools.</p>
                {mySociety ? (
                    <div style={{marginTop:'10px', padding:'10px', background:'rgba(106, 106, 255, 0.1)', borderRadius:'8px', display:'inline-block', border:'1px solid #6a6aff'}}>
                        <strong>Managing:</strong> {mySociety.name}
                    </div>
                ) : (
                    <p style={{color:'orange'}}>⚠️ Loading Society Info...</p>
                )}
            </div>

            {/* ➕ ADD MEMBER SECTION */}
            <div className="glass-card" style={{ marginBottom: "30px" }}>
                <h3>➕ Add New Member</h3>
                <p style={{fontSize:'0.9rem', color:'#aaa', marginBottom:'15px'}}>
                    Search for a registered student by email to promote them.
                </p>

                <div style={{display:'flex', gap:'10px', marginBottom:'20px'}}>
                    <input 
                        type="email" 
                        placeholder="student@example.com"
                        value={searchEmail}
                        onChange={(e) => setSearchEmail(e.target.value)}
                        style={{flex:1, padding:'12px', borderRadius:'8px', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', color:'white'}}
                    />
                    <button onClick={handleSearch} className="view-btn" style={{width:'auto', marginTop:0}}>
                        <Search size={18} /> Search
                    </button>
                </div>

                {searchResult && (
                    <div style={{background:'rgba(0,255,0,0.1)', padding:'15px', borderRadius:'8px', border:'1px solid #4caf50', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'15px'}}>
                        <div>
                            <strong>Found:</strong> {searchResult.name} <br/>
                            <small>{searchResult.email} ({searchResult.role})</small>
                        </div>
                        
                        <div style={{display:'flex', gap:'10px', alignItems:'center'}}>
                            <select 
                                value={selectedRole}
                                onChange={(e) => setSelectedRole(e.target.value)}
                                style={{padding:'10px', borderRadius:'6px', background:'#333', color:'white', border:'1px solid #555'}}
                            >
                                <option>Media Team</option>
                                <option>Logistics Team</option>
                                <option>Marketing Team</option>
                                <option>Finance Team</option>
                                <option>Creative Team</option>
                                <option>Society Team Member</option>
                            </select>
                            
                            <button onClick={addMember} disabled={processing} className="view-btn" style={{marginTop:0, width:'auto', background:'#4caf50'}}>
                                <UserPlus size={18} /> {processing ? "Adding..." : "Promote to Team"}
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* 📋 CURRENT TEAM LIST */}
            <div className="glass-card">
                <h3>👥 Current Team Members ({teamMembers.length})</h3>
                
                {teamMembers.length === 0 ? (
                    <p style={{color:'#aaa', padding:'20px', textAlign:'center'}}>No team members yet.</p>
                ) : (
                    <div style={{display:'grid', gap:'15px', marginTop:'20px'}}>
                        {teamMembers.map(member => (
                            <div key={member.id} style={{
                                display:'flex', justifyContent:'space-between', alignItems:'center',
                                background:'rgba(255,255,255,0.03)', padding:'15px', borderRadius:'10px',
                                borderLeft: '4px solid #6a6aff'
                            }}>
                                <div style={{display:'flex', gap:'15px', alignItems:'center'}}>
                                    <div style={{width:'40px', height:'40px', borderRadius:'50%', background:'#444', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'bold'}}>
                                        {member.name ? member.name.charAt(0) : "U"}
                                    </div>
                                    <div>
                                        <h4 style={{margin:0}}>{member.name}</h4>
                                        <div style={{display:'flex', gap:'10px', fontSize:'0.85rem', color:'#ccc', marginTop:'3px'}}>
                                            <span>📧 {member.email}</span>
                                            <span style={{color:'#6a6aff', background:'rgba(106, 106, 255, 0.1)', padding:'2px 6px', borderRadius:'4px'}}>
                                                {member.teamName || member.role}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <button 
                                    onClick={() => removeMember(member.id)}
                                    style={{background:'transparent', border:'none', color:'#ff4d4d', cursor:'pointer', padding:'8px'}}
                                    title="Remove from Team"
                                >
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

        </div>
      </div>
    </div>
  );
}