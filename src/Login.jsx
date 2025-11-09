import React, { useState } from "react";
import "./Login.css";
import bgImage from "./assets/bg.jpg";
import { useNavigate } from "react-router-dom";
import { auth , db , googleProvider } from "./firebase";
import { signInWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // ✅ Email/Password Login
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );

      const user = userCredential.user;

      // 🔎 Get user info from Firestore
      const userDocRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userDocRef);

      if (userSnap.exists()) {
        const userData = userSnap.data();
        alert(`🎉 Welcome back, ${userData.name || formData.email}!`);

        // 🚀 Role-based navigation
        switch (userData.role) {
          case "Student":
            navigate("/student-dashboard");
            break;
          case "Admin":
          case "Society Head":
            navigate("/admin-intro");
            break;
          case "Society Team Member":
            navigate("/my-societies");
            break;
          default:
            navigate("/student-dashboard");
        }
      } else {
        alert("⚠️ No user profile found in Firestore.");
      }
    } catch (error) {
      console.error("Login Error:", error);
      alert("❌ Login failed: " + error.message);
    }
  };

  // 🌐 Google Login
  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // 🗂️ Save user to Firestore if not exists
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        await setDoc(userRef, {
          name: user.displayName,
          email: user.email,
          role: "Student", // default for Google sign-in
          society: null,
          createdAt: new Date(),
        });
      }

      alert(`🎉 Welcome back, ${user.displayName}!`);
      navigate("/student-dashboard");
    } catch (error) {
      console.error("Google Login Error:", error);
      alert("❌ Google sign-in failed: " + error.message);
    }
  };

  return (
    <div
      className="login-page"
      style={{
        backgroundImage: `url(${bgImage})`,
      }}
    >
      <div className="login-container">
        <h2 className="login-title">LOGIN</h2>

        <form onSubmit={handleSubmit} className="login-form">
          <label>Email:</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label>Password:</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <button
            type="button"
            className="forget-btn"
            onClick={() => navigate("/forgot-password")}
          >
            Forget Password?
          </button>

          <button type="submit" className="login-btn">
            LOGIN
          </button>
        </form>

        {/* 🟢 Google Login Button */}
        <button onClick={handleGoogleLogin} className="login-btn google-btn">
          Login with Google
        </button>

        <p className="signup-text">
          DON’T HAVE AN ACCOUNT?
          <button className="signup-btn" onClick={() => navigate("/signup")}>
            SIGN UP
          </button>
        </p>
      </div>
    </div>
  );
}
