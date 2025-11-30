import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import FeedbackModal from "../components/FeedbackModal"; // 👈 Import Modal
import { 
  collection, 
  getDocs, 
  doc, 
  getDoc, 
  updateDoc, 
  arrayUnion, 
  arrayRemove,
  increment 
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { db } from "../firebase";
import { Heart, Users, CheckCircle, Plus, Flag } from "lucide-react"; // 👈 Import Flag
import "../styles/CommunitiesPage.css"; 

export default function CommunitiesPage() {
  const navigate = useNavigate();
  const auth = getAuth();
  const currentUser = auth.currentUser;

  // State
  const [societies, setSocieties] = useState([]);
  const [joinedIds, setJoinedIds] = useState([]);
  const [favIds, setFavIds] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSociety, setSelectedSociety] = useState(null);

  // 1. Fetch Data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "societies"));
        let fetchedSocieties = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        if (fetchedSocieties.length === 0) {
            fetchedSocieties = [
                { id: "fds", name: "FAST Dramatics Society", memberCount: 48, bannerUrl: "" },
                { id: "ieee", name: "IEEE NUCES", memberCount: 112, bannerUrl: "" },
                { id: "fmc", name: "FAST Media Club", memberCount: 67, bannerUrl: "" },
            ];
        }
        setSocieties(fetchedSocieties);

        if (currentUser) {
            const userDoc = await getDoc(doc(db, "users", currentUser.uid));
            if (userDoc.exists()) {
                const data = userDoc.data();
                setJoinedIds(data.joinedSocieties || []);
                setFavIds(data.favoriteSocieties || []);
            }
        }
      } catch (error) { console.error(error); } finally { setLoading(false); }
    };
    fetchData();
  }, [currentUser]);

  // Join/Fav Handlers (Same as before)
  const handleJoin = async (e, societyId) => {
    e.stopPropagation();
    if (!currentUser) return alert("Please login.");
    const isJoined = joinedIds.includes(societyId);
    try {
        await updateDoc(doc(db, "users", currentUser.uid), { joinedSocieties: isJoined ? arrayRemove(societyId) : arrayUnion(societyId) });
        await updateDoc(doc(db, "societies", societyId), { memberCount: isJoined ? increment(-1) : increment(1) });
        setJoinedIds(prev => isJoined ? prev.filter(id => id !== societyId) : [...prev, societyId]);
    } catch (error) { console.error(error); }
  };

  const handleFavorite = async (e, societyId) => {
    e.stopPropagation();
    if (!currentUser) return alert("Please login.");
    const isFav = favIds.includes(societyId);
    try {
        await updateDoc(doc(db, "users", currentUser.uid), { favoriteSocieties: isFav ? arrayRemove(societyId) : arrayUnion(societyId) });
        setFavIds(prev => isFav ? prev.filter(id => id !== societyId) : [...prev, societyId]);
    } catch (error) { console.error(error); }
  };

  // 🚩 Handle Report Click
  const openReportModal = (e, society) => {
    e.stopPropagation();
    setSelectedSociety(society);
    setIsModalOpen(true);
  };

  return (
    <div className="dashboard-wrapper">
      <Sidebar />
      <div className="dashboard-main">
        <Topbar />
        <div className="dashboard-content">
          <section className="dashboard-header glass-card" style={{marginBottom:'2rem'}}>
            <h2>🌍 Discover Communities</h2>
            <p>Join, Favorite, or Provide Feedback to societies.</p>
          </section>

          {loading ? <p style={{color:'white'}}>Loading...</p> : (
            <div className="community-grid">
              {societies.map((community) => {
                const isJoined = joinedIds.includes(community.id);
                const isFav = favIds.includes(community.id);

                return (
                    <div key={community.id} className="community-card glass-card" style={{position:'relative'}}>
                        {/* Banner */}
                        <div style={{height:'120px', background: 'linear-gradient(45deg, #222, #444)', overflow:'hidden'}}>
                             {community.bannerUrl && <img src={community.bannerUrl} alt={community.name} style={{width:'100%', height:'100%', objectFit:'cover', opacity:0.8}} />}
                        </div>
                        
                        {/* 🚩 Report Button (Top Right) */}
                        <button 
                            onClick={(e) => openReportModal(e, community)}
                            title="Report or Send Feedback"
                            style={{
                                position: 'absolute', top: '10px', right: '10px',
                                background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%',
                                width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                cursor: 'pointer', color: '#fff'
                            }}
                        >
                            <Flag size={14} />
                        </button>

                        <div style={{padding:'1.5rem'}}>
                            <div style={{display:'flex', justifyContent:'space-between', alignItems:'start'}}>
                                <h3 style={{margin:0, fontSize:'1.1rem'}}>{community.name}</h3>
                                <button onClick={(e) => handleFavorite(e, community.id)} style={{background:'transparent', border:'none', cursor:'pointer'}}>
                                    <Heart size={20} color={isFav ? "#ff4d4d" : "#aaa"} fill={isFav ? "#ff4d4d" : "none"} />
                                </button>
                            </div>
                            <p style={{color:'#aaa', fontSize:'0.9rem', marginTop:'5px', display:'flex', alignItems:'center', gap:'5px'}}>
                                <Users size={14} /> {community.memberCount || 0} members
                            </p>
                            <button className="join-btn" onClick={(e) => handleJoin(e, community.id)}
                                style={{
                                    marginTop: '15px', width: '100%', padding: '10px', borderRadius: '8px', border: 'none',
                                    background: isJoined ? 'rgba(76, 175, 80, 0.2)' : 'linear-gradient(90deg, #6a6aff, #8a7aff)',
                                    color: isJoined ? '#4caf50' : 'white', border: isJoined ? '1px solid #4caf50' : 'none',
                                    fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                                }}
                            >
                                {isJoined ? <><CheckCircle size={16} /> Joined</> : <><Plus size={16} /> Join Society</>}
                            </button>
                        </div>
                    </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 🟢 Render Modal */}
      <FeedbackModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        societyId={selectedSociety?.id}
        societyName={selectedSociety?.name}
      />
    </div>
  );
}