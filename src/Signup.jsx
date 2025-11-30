import React, { useState } from "react";
import "./Signup.css";
import bgImage from "./assets/bg.jpg";
import { useNavigate } from "react-router-dom";
import { auth, db, googleProvider } from "./firebase";
import {
  createUserWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc, collection } from "firebase/firestore";

/**
 * 🎓 SOCIOSPHERE SIGNUP PAGE
 * -------------------------------------------------------------
 * Handles new user registration for all roles:
 *   - Student
 *   - Society Head
 *   - Team
 * 
 * Includes:
 *   - Password strength validation
 *   - Conditional society selection
 *   - Role-based navigation
 *   - Google Signup (automatically assigns Student role)
 *   - Society registration form for Society Heads
 *   - Team registration with multiple members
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
    // NEW: Team registration fields
    teamName: "",
    teamMemberCount: 1,
    teamMembers: [{ name: "", email: "" }],
    // Society registration fields
    societyName: "",
    societyPurpose: "",
    mentorName: "",
    mentorEmail: "",
    expectedMembers: "",
    societyCategory: ""
  });

  const [isLoading, setIsLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // 🌀 Handle all inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === "teamMemberCount") {
      const count = parseInt(value) || 1;
      const newTeamMembers = [...formData.teamMembers];
      
      // Add or remove team members based on count
      if (count > newTeamMembers.length) {
        for (let i = newTeamMembers.length; i < count; i++) {
          newTeamMembers.push({ name: "", email: "" });
        }
      } else if (count < newTeamMembers.length) {
        newTeamMembers.splice(count);
      }
      
      setFormData({
        ...formData,
        teamMemberCount: count,
        teamMembers: newTeamMembers
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  // 🌀 Handle team member input changes
  const handleTeamMemberChange = (index, field, value) => {
    const updatedTeamMembers = [...formData.teamMembers];
    updatedTeamMembers[index][field] = value;
    
    setFormData({
      ...formData,
      teamMembers: updatedTeamMembers
    });
  };

  // ✅ Submit handler with Firebase integration
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    // Password validations
    if (formData.password !== formData.confirmPassword) {
      alert("⚠️ Passwords do not match!");
      setIsLoading(false);
      return;
    }
    if (formData.password.length < 8) {
      alert("⚠️ Password must be at least 8 characters long!");
      setIsLoading(false);
      return;
    }

    if (!formData.role) {
      alert("⚠️ Please select your role!");
      setIsLoading(false);
      return;
    }

    // Team validations
    if (formData.role === "Team") {
      if (!formData.teamName) {
        alert("⚠️ Please enter your team name!");
        setIsLoading(false);
        return;
      }
      
      // Validate team members
      for (let i = 0; i < formData.teamMembers.length; i++) {
        const member = formData.teamMembers[i];
        if (!member.name || !member.email) {
          alert(`⚠️ Please fill in name and email for team member ${i + 1}!`);
          setIsLoading(false);
          return;
        }
      }
    }

    // Society Head validations
    if (formData.role === "Society Head") {
      if (!formData.societyName || !formData.societyPurpose || !formData.mentorName || !formData.mentorEmail) {
        alert("⚠️ Please fill all society registration fields!");
        setIsLoading(false);
        return;
      }
    }

    try {
      let userId = null;
      let userEmail = formData.email;

      // 🔥 Create user in Firebase Auth (for individual roles)
      if (formData.role !== "Team") {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          formData.email,
          formData.password
        );

        const user = userCredential.user;
        userId = user.uid;

        // ✍️ Update user display name
        await updateProfile(user, {
          displayName: formData.name,
        });
      }

      let societyId = null;

      // 🏛️ If Society Head, create society document
      if (formData.role === "Society Head") {
        const societyData = {
          name: formData.societyName,
          description: formData.societyPurpose,
          // ✅ UPDATED: Add presidential1 field for login compatibility
          presidential1: formData.email, // This is the field used in login lookup
          presidentialName: formData.name, // This is the field used in login
          // Keep existing fields for backward compatibility
          presidentName: formData.name,
          presidentEmail: formData.email,
          presidentId: userId,
          mentorName: formData.mentorName,
          mentorEmail: formData.mentorEmail,
          expectedMembers: parseInt(formData.expectedMembers) || 0,
          category: formData.societyCategory || "General",
          status: "pending",
          createdAt: new Date(),
          appliedDate: new Date().toISOString().split('T')[0]
        };

        const societyRef = doc(collection(db, "societies"));
        await setDoc(societyRef, societyData);
        societyId = societyRef.id;

        console.log("Society created with ID:", societyId);
        console.log("Society data:", societyData);

        alert(`🎉 Society "${formData.societyName}" application submitted! You will be able to login once admin approves your society.`);
        navigate("/login");
        return;
      }

      // 👥 If Team, create team document and individual member accounts
      if (formData.role === "Team") {
        const teamData = {
          teamName: formData.teamName,
          teamMembers: formData.teamMembers,
          createdAt: new Date(),
          status: "active"
        };

        // Create team document
        const teamRef = doc(collection(db, "teams"));
        const teamId = teamRef.id;
        await setDoc(teamRef, teamData);

        // Create individual accounts for each team member
        for (const member of formData.teamMembers) {
          try {
            const memberCredential = await createUserWithEmailAndPassword(
              auth,
              member.email,
              formData.password
            );

            const memberUser = memberCredential.user;

            // Update member display name
            await updateProfile(memberUser, {
              displayName: member.name,
            });

            // Store member info in Firestore
            await setDoc(doc(db, "users", memberUser.uid), {
              name: member.name,
              email: member.email,
              role: "Team Member",
              teamId: teamId,
              teamName: formData.teamName,
              status: "active",
              createdAt: new Date(),
            });

          } catch (error) {
            console.error(`Error creating account for ${member.email}:`, error);
            // Continue with other members even if one fails
          }
        }

        alert(`🎉 Team "${formData.teamName}" created successfully! All team members can login with their email and the team password.`);
        navigate("/login");
        return;
      }

      // 🗂️ Store user info in Firestore for individual roles
      if (formData.role !== "Team") {
        await setDoc(doc(db, "users", userId), {
          name: formData.name,
          email: formData.email,
          role: formData.role,
          society: formData.role === "Society Head" ? societyId : null,
          status: formData.role === "Society Head" ? "pending" : "active",
          createdAt: new Date(),
        });
      }

      // 🚀 Role-Based Navigation
      switch (formData.role) {
        case "Student":
          alert(`🎉 Welcome, ${formData.name}! Your student account has been created successfully.`);
          navigate("/student-dashboard");
          break;
        case "Society Head":
          // Already handled above with early return
          break;
        default:
          alert(`🎉 Welcome, ${formData.name}! Your account has been created successfully.`);
          navigate("/login");
      }
    } catch (error) {
      console.error("Signup Error:", error);
      
      // More specific error messages
      if (error.code === "auth/email-already-in-use") {
        alert("❌ This email is already registered. Please use a different email or try logging in.");
      } else if (error.code === "auth/weak-password") {
        alert("❌ Password is too weak. Please use a stronger password.");
      } else if (error.code === "auth/invalid-email") {
        alert("❌ Invalid email address. Please check your email format.");
      } else {
        alert("❌ Error creating account: " + error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // 🌐 Google Signup Handler - AUTOMATICALLY ASSIGNS STUDENT ROLE
  const handleGoogleSignup = async () => {
    setGoogleLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // 🗂️ Save user data in Firestore - AUTO ASSIGN STUDENT ROLE
      await setDoc(
        doc(db, "users", user.uid),
        {
          name: user.displayName || "Google User",
          email: user.email,
          role: "Student",
          society: null,
          status: "active",
          createdAt: new Date(),
          googleSignup: true,
        },
        { merge: true }
      );

      alert(`🎉 Welcome, ${user.displayName || "Student"}! You've been automatically registered as a Student with Google.`);
      navigate("/student-dashboard");
    } catch (error) {
      console.error("Google Signup Error:", error);
      
      if (error.code === "auth/popup-closed-by-user") {
        alert("⚠️ Google signup was cancelled. Please try again.");
      } else if (error.code === "auth/popup-blocked") {
        alert("⚠️ Popup was blocked. Please allow popups for this site and try again.");
      } else {
        alert("❌ Google signup failed: " + error.message);
      }
    } finally {
      setGoogleLoading(false);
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
          <div className="form-group">
            <label>Full Name:</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              required={formData.role !== "Team"}
              disabled={isLoading}
            />
          </div>

          {/* 📧 Email */}
          <div className="form-group">
            <label>Email Address:</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required={formData.role !== "Team"}
              disabled={isLoading}
            />
          </div>

          {/* 🎯 Role */}
          <div className="form-group">
            <label>Your Role:</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
              disabled={isLoading}
            >
              <option value="">Select your role</option>
              <option value="Student">🎓 Student</option>
              <option value="Society Head">🤝 Society Head</option>
              <option value="Team">👥 Team</option>
            </select>
          </div>

          {/* 👥 TEAM REGISTRATION FORM */}
          {formData.role === "Team" && (
            <div className="team-registration fade-slide">
              <div className="section-divider">
                <span>Team Registration</span>
              </div>

              {/* Team Name */}
              <div className="form-group">
                <label>Team Name:</label>
                <input
                  type="text"
                  name="teamName"
                  value={formData.teamName}
                  onChange={handleChange}
                  placeholder="Enter your team name"
                  required
                  disabled={isLoading}
                />
              </div>

              {/* Number of Team Members */}
              <div className="form-group">
                <label>Number of Team Members:</label>
                <input
                  type="number"
                  name="teamMemberCount"
                  value={formData.teamMemberCount}
                  onChange={handleChange}
                  min="1"
                  max="10"
                  placeholder="How many team members?"
                  required
                  disabled={isLoading}
                />
              </div>

              {/* Team Members */}
              <div className="team-members-section">
                <h4>Team Members:</h4>
                {formData.teamMembers.map((member, index) => (
                  <div key={index} className="team-member-row">
                    <div className="form-group half-width">
                      <label>Member {index + 1} Name:</label>
                      <input
                        type="text"
                        value={member.name}
                        onChange={(e) => handleTeamMemberChange(index, 'name', e.target.value)}
                        placeholder={`Enter member ${index + 1} name`}
                        required
                        disabled={isLoading}
                      />
                    </div>
                    <div className="form-group half-width">
                      <label>Member {index + 1} Email:</label>
                      <input
                        type="email"
                        value={member.email}
                        onChange={(e) => handleTeamMemberChange(index, 'email', e.target.value)}
                        placeholder={`Enter member ${index + 1} email`}
                        required
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Team Info Notice */}
              <div className="team-info">
                <p>💡 <strong>Note:</strong> All team members will share the same password and can login with their individual emails.</p>
              </div>
            </div>
          )}

          {/* 🏛️ SOCIETY REGISTRATION FORM (Only for Society Head) */}
          {formData.role === "Society Head" && (
            <div className="society-registration fade-slide">
              <div className="section-divider">
                <span>Society Registration</span>
              </div>

              {/* Society Name */}
              <div className="form-group">
                <label>Society Name:</label>
                <input
                  type="text"
                  name="societyName"
                  value={formData.societyName}
                  onChange={handleChange}
                  placeholder="Enter your society name"
                  required
                  disabled={isLoading}
                />
              </div>

              {/* Society Purpose */}
              <div className="form-group">
                <label>Society Purpose/Description:</label>
                <textarea
                  name="societyPurpose"
                  value={formData.societyPurpose}
                  onChange={handleChange}
                  placeholder="Describe the purpose and goals of your society..."
                  rows="3"
                  required
                  disabled={isLoading}
                />
              </div>

              {/* Mentor Name */}
              <div className="form-group">
                <label>Mentor Name:</label>
                <input
                  type="text"
                  name="mentorName"
                  value={formData.mentorName}
                  onChange={handleChange}
                  placeholder="Enter mentor's full name"
                  required
                  disabled={isLoading}
                />
              </div>

              {/* Mentor Email */}
              <div className="form-group">
                <label>Mentor Email:</label>
                <input
                  type="email"
                  name="mentorEmail"
                  value={formData.mentorEmail}
                  onChange={handleChange}
                  placeholder="Enter mentor's email address"
                  required
                  disabled={isLoading}
                />
              </div>

              <div className="form-row">
                {/* Expected Members */}
                <div className="form-group half-width">
                  <label>Expected Members:</label>
                  <input
                    type="number"
                    name="expectedMembers"
                    value={formData.expectedMembers}
                    onChange={handleChange}
                    placeholder="e.g., 25"
                    min="5"
                    max="500"
                    disabled={isLoading}
                  />
                </div>

                {/* Society Category */}
                <div className="form-group half-width">
                  <label>Society Category:</label>
                  <select
                    name="societyCategory"
                    value={formData.societyCategory}
                    onChange={handleChange}
                    disabled={isLoading}
                  >
                    <option value="">Select category</option>
                    <option value="Technology">💻 Technology</option>
                    <option value="Cultural">🎭 Cultural</option>
                    <option value="Sports">⚽ Sports</option>
                    <option value="Academic">📚 Academic</option>
                    <option value="Social">🤝 Social</option>
                    <option value="Arts">🎨 Arts</option>
                    <option value="Business">💼 Business</option>
                    <option value="General">🌐 General</option>
                  </select>
                </div>
              </div>

              {/* 🚫 Society Head Approval Notice */}
              <div className="approval-notice">
                <p>⚠️ <strong>Important:</strong> Your society needs admin approval before you can access the system. You'll be notified via email once approved.</p>
                <p>🔑 <strong>Login Note:</strong> After approval, you can login using your email and password.</p>
              </div>
            </div>
          )}

          {/* 🔒 Password */}
          <div className="form-group">
            <label>Password:</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="At least 8 characters"
              required
              minLength="8"
              disabled={isLoading}
            />
          </div>

          {/* 🔒 Confirm Password */}
          <div className="form-group">
            <label>Confirm Password:</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              required
              disabled={isLoading}
            />
          </div>

          {/* 🚀 Submit */}
          <button 
            type="submit" 
            className={`signup-btn ${isLoading ? 'loading' : ''}`}
            disabled={isLoading}
          >
            {isLoading ? 'CREATING ACCOUNT...' : 'SIGN UP'}
          </button>
        </form>

        {/* 🔗 OR Divider */}
        <div className="or-divider">
          <span>OR</span>
        </div>

        {/* 🟢 Google Sign-Up - AUTOMATIC STUDENT ROLE */}
        <button 
          onClick={handleGoogleSignup} 
          className={`signup-btn google-btn ${googleLoading ? 'loading' : ''}`}
          disabled={googleLoading || isLoading}
        >
          {googleLoading ? 'SIGNING UP...' : '🎯 Sign Up with Google (Auto Student Role)'}
        </button>

        {/* ℹ️ Google Signup Info */}
        <div className="google-info">
          <p>📝 <strong>Google Signup Note:</strong> You'll be automatically registered as a Student. Contact admin for role changes.</p>
        </div>

        {/* 🔁 Redirect to Login */}
        <p className="login-text">
          ALREADY HAVE AN ACCOUNT?{" "}
          <button className="login-btn" onClick={() => navigate("/login")} disabled={isLoading || googleLoading}>
            LOGIN
          </button>
        </p>
      </div>
    </div>
  );
}