import React, { useEffect, useState } from "react";
import { Search, Bell } from "lucide-react";
import "../dashboard.css";
import { getAuth } from "firebase/auth";
import { getFirestore, doc, getDoc } from "firebase/firestore";
import { app } from "../firebase"; // make sure path is correct

export default function Topbar() {
  const [role, setRole] = useState(""); // store user role
  const auth = getAuth(app);
  const db = getFirestore(app);

  useEffect(() => {
    const fetchUserRole = async () => {
      if (!auth.currentUser) return;

      try {
        const userDocRef = doc(db, "users", auth.currentUser.uid); // your Firestore user doc
        const userSnapshot = await getDoc(userDocRef);

        if (userSnapshot.exists()) {
          const userData = userSnapshot.data();
          setRole(userData.role || "User"); // default to "User" if role missing
        } else {
          setRole("User");
        }
      } catch (error) {
        console.error("Error fetching user role:", error);
        setRole("User");
      }
    };

    fetchUserRole();
  }, [auth, db]);

  return (
    <header className="topbar">
      {/* Left Section */}
      <div className="topbar-left">
        <h1 className="topbar-title">{role}</h1>
      </div>

      {/* Right Section */}
      <div className="topbar-right">
        <button className="icon-btn" title="Search">
          <Search size={20} />
        </button>
        <button className="icon-btn" title="Notifications">
          <Bell size={20} />
        </button>
        <div className="profile-pic">
          <img
            src="/src/assets/profile.png"
            alt="Profile"
            title="View Profile"
          />
        </div>
      </div>
    </header>
  );
}
