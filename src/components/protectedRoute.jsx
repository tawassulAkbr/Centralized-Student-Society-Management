import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./authContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // --- 1. GET LOCAL CREDENTIALS ---
  const localRole = localStorage.getItem("verifiedRole");
  const localUid = localStorage.getItem("verifiedUid");
  const securityVerified = localStorage.getItem("securityVerified");

  // --- 2. LOADING STATE ---
  if (loading) {
    return <div style={{height:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#121212', color:'white'}}>Loading...</div>;
  }

  // --- 3. AUTHENTICATION CHECK ---
  // Allow if Firebase User exists OR if we have valid Local Credentials (fallback)
  const isAuthenticated = user || (localUid && localRole);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // --- 4. ROLE AUTHORIZATION ---
  const isAdminPath = location.pathname === "/admin-dashboard";
  const societyHeadPaths = ["/dashboard", "/team-analytics", "/event-proposal", "/team-management", "/team-details", "/society-notifications"];
  
  // Normalize Role Strings
  const isSocietyHead = localRole === "Society Head" || localRole === "society_head";
  const isAdmin = (localRole === "Admin" || localRole === "admin") && securityVerified === "true";

  // A. Admin Dashboard Check
  if (isAdminPath && !isAdmin) {
    // If user has admin role but hasn't passed security gate, send to loader
    if (localRole === "admin" && securityVerified !== "true") {
        return <Navigate to="/admin-intro" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }
  
  // B. Society Head Route Check
  if (societyHeadPaths.includes(location.pathname) && !isSocietyHead && !isAdmin) {
    return <Navigate to="/student-dashboard" replace />;
  }
  
  // Access Granted
  return children;
}