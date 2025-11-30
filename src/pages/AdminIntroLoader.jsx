import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../components/authContext";
import { getAuth, signInAnonymously } from "firebase/auth"; // Import SignIn
import "../styles/AdminIntroLoader.css";

export default function AdminIntroLoader() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const auth = getAuth(); // Get Auth instance

  const [loading, setLoading] = useState(true);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [userInfo, setUserInfo] = useState(null);

  const SECURITY_PASSWORD = "admin123";
  const MAX_ATTEMPTS = 3;

  useEffect(() => {
    // 1. Get the local user info passed from Login.jsx
    const storedUser = localStorage.getItem("adminUser");

    if (!storedUser) {
      // If we don't even have local info, go back to login
      navigate("/login");
      return;
    }

    const userData = JSON.parse(storedUser);
    setUserInfo(userData);

    // 2. SESSION RECOVERY / CREATION LOGIC
    const handleSession = async () => {
        // If we are already logged in (e.g. Society Head via Email), great.
        if (user) {
            proceedWithUser(userData, user);
            return;
        }

        // If we are NOT logged in, but we are an ADMIN (Hardcoded flow),
        // we must sign in Anonymously to satisfy Firebase Rules.
        if (!user && userData.role === "admin") {
            try {
                console.log("Creating Anonymous Session for Admin...");
                const anonCred = await signInAnonymously(auth);
                // Proceed with the new anonymous user
                proceedWithUser(userData, anonCred.user);
            } catch (err) {
                console.error("Anonymous Auth Failed:", err);
                setError("Failed to create admin session. Check Firebase Console.");
            }
            return;
        }

        // If Society Head is missing session, wait a bit or redirect
        if (!user && (userData.role === "society_head" || userData.role === "Society Head")) {
             // If auth is still loading, do nothing, useEffect will re-run
             if (authLoading) return;
             
             // If finished loading and still no user, they must login again
             console.log("Society Head missing session.");
             navigate("/login");
        }
    };

    handleSession();

  }, [navigate, user, authLoading, auth]);

  // Helper to handle redirection logic once session exists
  const proceedWithUser = (localData, firebaseUser) => {
      // Allow UI to show
      setLoading(false);

      // Save the UID for dashboard fetching
      localStorage.setItem("verifiedUid", firebaseUser.uid);

      // Auto-Redirect Society Heads
      if (localData.role === "society_head" || localData.role === "Society Head") {
          localStorage.setItem("securityVerified", "true");
          localStorage.setItem("verifiedRole", "society_head");
          localStorage.setItem("verifiedEmail", localData.email);
          
          setTimeout(() => {
              navigate("/head-dashboard"); // or /team-analytics
              localStorage.removeItem("adminUser");
          }, 1500);
      }
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();

    if (password === SECURITY_PASSWORD) {
      setError("");
      setAuthenticated(true);

      // Set Golden Keys
      localStorage.setItem("securityVerified", "true");
      localStorage.setItem("verifiedRole", "admin");
      localStorage.setItem("verifiedEmail", userInfo?.email || "admin@sociosphere.com");
      
      // If we signed in anonymously, the UID is already in localStorage from proceedWithUser
      // But we set it again to be safe if user exists
      if (user) localStorage.setItem("verifiedUid", user.uid);

      setTimeout(() => {
        navigate("/admin-dashboard");
        localStorage.removeItem("adminUser");
      }, 1000);
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      if (newAttempts >= MAX_ATTEMPTS) {
        setError("❌ Maximum attempts reached.");
        setTimeout(() => navigate("/login"), 2000);
      } else {
        setError(`❌ Incorrect. ${MAX_ATTEMPTS - newAttempts} attempts left.`);
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") handlePasswordSubmit(e);
  };

  if (loading) {
    return (
      <div className="intro-loader">
        <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="intro-logo">
          SocioSphere
        </motion.h1>
        {/* Helper text if it gets stuck */}
        <p style={{marginTop: '20px', color: '#666', fontSize: '0.8rem'}}>Verifying Session...</p>
      </div>
    );
  }

  // Admin Gate UI
  if (!authenticated && userInfo?.role === "admin") {
    return (
      <div className="intro-loader">
        <motion.div className="gate-box" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h2>🔐 Admin Security Gate</h2>
          <p>Verify: {userInfo.email}</p>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyPress={handleKeyPress}
            className="password-input"
          />
          <button onClick={handlePasswordSubmit} className="submit-btn">Verify</button>
          {error && <p className="error">{error}</p>}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="intro-loader">
      <motion.div className="success-box" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h2>Access Granted</h2>
      </motion.div>
    </div>
  );
}