import React, { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "../dashboard.css";
import { getAuth } from "firebase/auth";
import { getFirestore, doc, getDoc } from "firebase/firestore";
import { app } from "../firebase";

export default function Topbar() {
  const [displayData, setDisplayData] = useState({
    mainTitle: "Welcome",
    subTitle: "",
    photoURL: "",
    isHighlight: false, // Flag for special styling
  });
  
  const auth = getAuth(app);
  const db = getFirestore(app);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      if (!auth.currentUser) return;
      try {
        const userDocRef = doc(db, "users", auth.currentUser.uid);
        const userSnapshot = await getDoc(userDocRef);
        
        if (userSnapshot.exists()) {
          const userData = userSnapshot.data();
          const userRole = userData.role || "";
          const userName = userData.name || "User";
          const userPhoto = userData.photoURL || "";

          // --- LOGIC FOR HEADER DISPLAY ---

          // 1. ADMIN LOGIC
          if (userRole === "admin" || userRole === "Admin") {
            setDisplayData({
              mainTitle: "Admin",
              subTitle: "Tawassul Akbar",
              photoURL: userPhoto,
              isHighlight: true 
            });
          }

          // 2. SOCIETY HEAD LOGIC
          else if (userRole === "Society Head" || userRole === "society_head") {
            let societyName = "My Society";

            if (userData.societyName) {
                societyName = userData.societyName;
            } else if (userData.societyId) {
                const societyDocRef = doc(db, "societies", userData.societyId);
                const societySnap = await getDoc(societyDocRef);
                if (societySnap.exists()) {
                    societyName = societySnap.data().societyName || societySnap.data().name || "My Society";
                }
            }

            setDisplayData({
              mainTitle: societyName,
              subTitle: userName, 
              photoURL: userPhoto,
              isHighlight: true 
            });
          } 
          
          // 3. TEAM MEMBER LOGIC
          else if (userRole === "Team Member" || userRole === "Society Team Member") {
            let teamName = "My Team";
            
            if (userData.teamId) {
                const teamDocRef = doc(db, "teams", userData.teamId);
                const teamSnapshot = await getDoc(teamDocRef);
                if (teamSnapshot.exists()) {
                    teamName = teamSnapshot.data().teamName || "My Team";
                }
            } else if (userData.teamName) {
                teamName = userData.teamName;
            }

            setDisplayData({
              mainTitle: teamName,
              subTitle: userName, 
              photoURL: userPhoto,
              isHighlight: true 
            });
          } 
          
          // 4. STUDENT / OTHER LOGIC
          else {
            setDisplayData({
              mainTitle: userName,
              subTitle: userRole || "Student",
              photoURL: userPhoto,
              isHighlight: false
            });
          }
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };
    
    fetchUserData();
  }, [auth, db]);

  const handleNotificationClick = () => {
    navigate("/announcements");
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="user-welcome">
          {/* Main Title */}
          <h1 
            className="topbar-username" 
            style={{ 
              margin: 0,
              transition: 'all 0.3s ease',
              // Dynamic Styling
              color: displayData.isHighlight ? '#2e8b57' : 'inherit', // SeaGreen for a nice shine base
              fontWeight: displayData.isHighlight ? '300' : '600',    // Thin font
              textShadow: displayData.isHighlight ? '0 0 10px rgba(46, 139, 87, 0.6)' : 'none', // Glow effect
              letterSpacing: displayData.isHighlight ? '1px' : 'normal'
            }}
          >
            {displayData.mainTitle}
          </h1>
          
          {/* Sub Title */}
          <p className="team-name-display" style={{ marginTop: '2px', fontSize: '0.9rem', color: '#666', fontWeight: '500' }}>
             {displayData.subTitle}
          </p>
        </div>
      </div>

      <div className="topbar-right">
        <button
          className="icon-btn"
          title="Notifications"
          onClick={handleNotificationClick}
        >
          <Bell size={20} />
        </button>

        {/* Profile Picture */}
        <div className="profile-pic" style={{ width: '45px', height: '45px', cursor: 'pointer' }} onClick={() => navigate('/settings')}>
           {displayData.photoURL ? (
             <img 
               src={displayData.photoURL} 
               alt="Profile" 
               title="View Profile" 
               style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: '2px solid #ddd' }}
             />
           ) : (
             <div 
               style={{
                 width: '100%', 
                 height: '100%', 
                 borderRadius: '50%', 
                 backgroundColor: '#4169E1', 
                 color: 'white', 
                 display: 'flex', 
                 alignItems: 'center', 
                 justifyContent: 'center',
                 fontWeight: 'bold',
                 fontSize: '18px'
               }}
               title="View Profile"
             >
               {displayData.mainTitle ? displayData.mainTitle.charAt(0).toUpperCase() : "U"}
             </div>
           )}
        </div>
      </div>
    </header>
  );
}