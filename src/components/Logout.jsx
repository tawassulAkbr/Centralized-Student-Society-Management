// src/components/Logout.jsx
import React, { useEffect } from "react";
import { getAuth, signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { app } from "../firebase"; // adjust path if needed

export default function Logout() {
  const navigate = useNavigate();
  const auth = getAuth(app);

  useEffect(() => {
    const performLogout = async () => {
      try {
        await signOut(auth);
        console.log("✅ User signed out successfully");
        navigate("/login", { replace: true });
      } catch (error) {
        console.error("❌ Logout Error:", error);
        alert("Logout failed. Please try again.");
      }
    };

    performLogout();
  }, [auth, navigate]);

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
      }}
    >
      <h2>Signing you out...</h2>
      <p>Please wait</p>
    </div>
  );
}