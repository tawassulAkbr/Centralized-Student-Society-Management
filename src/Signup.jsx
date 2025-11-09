import React, { useState } from "react";
import "./Signup.css";
import bgImage from "./assets/bg.jpg";
import { useNavigate } from "react-router-dom";
import { auth , db , googleProvider } from "./firebase";



import {
  createUserWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

/**
 * 🎓 SOCIOSPHERE SIGNUP PAGE
 * -------------------------------------------------------------
 * Handles new user registration for all roles:
 *   - Student
 *   - Admin
 *   - Society Head
 *   - Society Team Member
 * 
 * Includes:
 *   - Password strength validation
 *   - Conditional society selection
 *   - Role-based navigation
 */

export default function Signup() {
  const navigate = useNavigate();

  // 🧾 State for form data
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "",
    society: "",
  });

  // 🌀 Handle all inputs
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // ✅ Submit handler with Firebase integration
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Password validations
    if (formData.password !== formData.confirmPassword) {
      alert("⚠️ Passwords do not match!");
      return;
    }
    if (formData.password.length < 8) {
      alert("⚠️ Password must be at least 8 characters long!");
      return;
    }

    if (!formData.role) {
      alert("⚠️ Please select your role!");
      return;
    }

    if (
      (formData.role === "Society Head" ||
        formData.role === "Society Team Member") &&
      !formData.society
    ) {
      alert("⚠️ Please select your society!");
      return;
    }

    try {
      // 🔥 Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );

      // ✍️ Update user display name
      await updateProfile(userCredential.user, {
        displayName: formData.name,
      });

      // 🗂️ Store user info in Firestore
      await setDoc(doc(db, "users", userCredential.user.uid), {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        society: formData.society || null,
        createdAt: new Date(),
      });

      alert(
        `🎉 Welcome, ${formData.name}! You have signed up as a ${formData.role}${
          formData.society ? ` from ${formData.society}` : ""
        }!`
      );

      // 🚀 Role-Based Navigation
      switch (formData.role) {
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
          navigate("/login");
      }
    } catch (error) {
      console.error("Signup Error:", error);
      alert("❌ Error creating account: " + error.message);
    }
  };

  // 🌐 Google Signup Handler
  const handleGoogleSignup = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // 🗂️ Save user data in Firestore
      await setDoc(
        doc(db, "users", user.uid),
        {
          name: user.displayName,
          email: user.email,
          role: "Student", // default role for Google signup
          society: null,
          createdAt: new Date(),
        },
        { merge: true }
      );

      alert(`🎉 Welcome, ${user.displayName}! Signed up with Google.`);
      navigate("/student-dashboard");
    } catch (error) {
      console.error("Google Signup Error:", error);
      alert("❌ Google signup failed: " + error.message);
    }
  };

  return (
    <div
      className="signup-page"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      <div className="signup-container fade-in">
        <h2 className="signup-title">SIGN UP</h2>

        <form onSubmit={handleSubmit} className="signup-form">
          {/* 👤 Name */}
          <label>Name:</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          {/* 📧 Email */}
          <label>Email:</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          {/* 🎯 Role */}
          <label>Your Role:</label>
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            required
          >
            <option value="">Select your role</option>
            <option value="Student">🎓 Student</option>
            <option value="Admin">🧑‍💼 Admin</option>
            <option value="Society Head">🤝 Society Head</option>
            <option value="Society Team Member">👥 Society Team Member</option>
          </select>

          {/* 🏛️ Society Dropdown (for Head or Member only) */}
          {(formData.role === "Society Head" ||
            formData.role === "Society Team Member") && (
            <div className="society-field fade-slide">
              <label>Select your Society:</label>
              <select
                name="society"
                value={formData.society}
                onChange={handleChange}
                required
              >
                <option value="">Choose your society</option>
                <option value="FAST Adventure Club">FAST Adventure Club</option>
                <option value="FAST Dramatics Society">
                  FAST Dramatics Society
                </option>
                <option value="FAST Debating Society">
                  FAST Debating Society
                </option>
                <option value="IEEE NUCES">IEEE NUCES</option>
                <option value="ACM NUCES">ACM NUCES</option>
                <option value="FAST Sports Society">FAST Sports Society</option>
                <option value="FAST Literary Society">
                  FAST Literary Society
                </option>
                <option value="FAST Media Club">FAST Media Club</option>
                <option value="FAST Music Society">FAST Music Society</option>
              </select>
            </div>
          )}

          {/* 🔒 Password */}
          <label>Password:</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            minLength="8"
          />

          {/* 🔒 Confirm Password */}
          <label>Confirm Password:</label>
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />

          {/* 🚀 Submit */}
          <button type="submit" className="signup-btn">
            SIGN UP
          </button>
        </form>

        {/* 🟢 Google Sign-Up */}
        <button onClick={handleGoogleSignup} className="signup-btn google-btn">
          Sign Up with Google
        </button>

        {/* 🔁 Redirect to Login */}
        <p className="login-text">
          ALREADY HAVE AN ACCOUNT?{" "}
          <button className="login-btn" onClick={() => navigate("/login")}>
            LOGIN
          </button>
        </p>
      </div>
    </div>
  );
}
