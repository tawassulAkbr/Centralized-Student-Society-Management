import React, { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "../dashboard.css";
import { getAuth } from "firebase/auth";
import { getFirestore, doc, getDoc } from "firebase/firestore";
import { app } from "../firebase";

export default function Topbar() {
  const [userName, setUserName] = useState("");
  const auth = getAuth(app);
  const db = getFirestore(app);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserName = async () => {
      if (!auth.currentUser) return;
      try {
        const userDocRef = doc(db, "users", auth.currentUser.uid);
        const userSnapshot = await getDoc(userDocRef);
        if (userSnapshot.exists()) {
          const userData = userSnapshot.data();
          setUserName(userData.name || "");
        } else {
          setUserName("");
        }
      } catch (error) {
        console.error("Error fetching user name:", error);
        setUserName("");
      }
    };
    fetchUserName();
  }, [auth, db]);

  const handleNotificationClick = () => {
    navigate("/announcements");
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        {userName && <h1 className="topbar-username">Welcome, {userName}</h1>}
      </div>

      <div className="topbar-right">
        <button
          className="icon-btn"
          title="Notifications"
          onClick={handleNotificationClick}
        >
          <Bell size={20} />
        </button>

        <div className="profile-pic">
          <img src="/src/assets/profile.png" alt="Profile" title="View Profile" />
        </div>
      </div>
    </header>
  );
}