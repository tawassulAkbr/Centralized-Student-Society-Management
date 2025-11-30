import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import "../styles/Settings.css";

import {
  getAuth,
  onAuthStateChanged,
  reauthenticateWithCredential,
  EmailAuthProvider,
  updatePassword,
} from "firebase/auth";

import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
} from "firebase/firestore";

// New Imports for Image Upload
import { 
  getStorage, 
  ref, 
  uploadBytes, 
  getDownloadURL 
} from "firebase/storage";

import { app } from "../firebase";

export default function Settings() {
  const navigate = useNavigate();
  const auth = getAuth(app);
  const db = getFirestore(app);
  const storage = getStorage(app); // Initialize Storage

  const [loading, setLoading] = useState(true);
  const [uid, setUid] = useState(null);
  
  // State for image upload
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [settings, setSettings] = useState({
    name: "",
    email: "",
    phone: "",
    dob: "",
    notifications: true,
    gender: "",
    university: "",
    department: "",
    photoURL: "",
    interests: [],
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const INTERESTS = [
    "Tech",
    "Social",
    "Media",
    "Sports",
    "Arts",
    "Literary",
    "Management",
    "Community",
  ];

  // ===============================================================
  // Load user data
  // ===============================================================
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate("/login");
        return;
      }

      setUid(user.uid);

      const userRef = doc(db, "users", user.uid);
      const snap = await getDoc(userRef);

      if (snap.exists()) {
        const data = snap.data();
        setSettings({
          name: data.name || "",
          email: user.email,
          phone: data.phone || "",
          dob: data.dob || "",
          notifications: data.notifications ?? true,
          gender: data.gender || "",
          university: data.university || "",
          department: data.department || "",
          photoURL: data.photoURL || "",
          interests: Array.isArray(data.interests) ? data.interests : [],
        });
        // Set initial preview if photoURL exists
        if (data.photoURL) {
            setImagePreview(data.photoURL);
        }
      } else {
        await setDoc(
          userRef,
          { email: user.email, createdAt: new Date() },
          { merge: true }
        );
      }

      setLoading(false);
    });

    return () => unsub();
  }, []);

  // ===============================================================
  // Input handlers
  // ===============================================================
  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Handle File Selection
  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      // Create a local preview URL
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const toggleInterest = (interest) => {
    setSettings((prev) => {
      const exists = prev.interests.includes(interest);
      return {
        ...prev,
        interests: exists
          ? prev.interests.filter((i) => i !== interest)
          : [...prev.interests, interest],
      };
    });
  };

  // ===============================================================
  // Save profile data (including Image Upload)
  // ===============================================================
  const handleSave = async (e) => {
    e.preventDefault();
    if (!uid) return alert("User not loaded yet.");

    try {
      setUploading(true);
      let finalPhotoURL = settings.photoURL;

      // 1. If a new image file is selected, upload it to Firebase Storage
      if (imageFile) {
        const storageRef = ref(storage, `profile_images/${uid}_${Date.now()}`);
        await uploadBytes(storageRef, imageFile);
        finalPhotoURL = await getDownloadURL(storageRef);
      }

      const userRef = doc(db, "users", uid);

      const payload = {
        name: settings.name || "",
        phone: settings.phone || "",
        dob: settings.dob || "",
        notifications: settings.notifications,
        gender: settings.gender || "",
        university: settings.university || "",
        department: settings.department || "",
        photoURL: finalPhotoURL, // Save the new URL
        interests: settings.interests || [],
        updatedAt: new Date(),
      };

      // 2. Update Firestore
      await updateDoc(userRef, payload);
      
      // Update local state with the new URL
      setSettings(prev => ({ ...prev, photoURL: finalPhotoURL }));
      setImageFile(null); // Reset file input
      
      alert("✅ Profile and Image updated successfully.");
    } catch (error) {
      console.error("Error saving profile:", error);
      alert("❌ Error saving profile. Make sure Storage is enabled in Firebase Console.");
    } finally {
      setUploading(false);
    }
  };

  // ===============================================================
  // Password Change
  // ===============================================================
  const onPasswordInput = (e) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const { currentPassword, newPassword, confirmPassword } = passwordForm;

    if (!currentPassword || !newPassword || !confirmPassword)
      return alert("Fill all password fields.");

    if (newPassword.length < 6)
      return alert("New password must be at least 6 characters.");

    if (newPassword !== confirmPassword)
      return alert("Passwords do not match.");

    const user = auth.currentUser;
    if (!user) return alert("No logged in user.");

    try {
      const credential = EmailAuthProvider.credential(
        user.email,
        currentPassword
      );

      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      alert("✅ Password changed.");
    } catch (err) {
      console.log(err);
      alert("❌ Wrong current password.");
    }
  };

  const handleLogout = () => navigate("/logout");

  if (loading) return <div className="settings-main">Loading...</div>;

  return (
    <div className="settings-wrapper">
      <Sidebar />

      <div className="settings-main">
        <Topbar />

        <div className="settings-content">
          <section className="settings-header glass-card">
            <h2>Profile & Preferences</h2>
            <p>Update your personal info and profile picture.</p>
          </section>

          <form className="settings-form glass-card" onSubmit={handleSave}>
            
            {/* Profile Image Section */}
            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px' }}>
                <div style={{ 
                    width: '100px', 
                    height: '100px', 
                    borderRadius: '50%', 
                    overflow: 'hidden', 
                    backgroundColor: '#eee',
                    border: '3px solid #ccc',
                    flexShrink: 0
                }}>
                    <img 
                        src={imagePreview || "https://via.placeholder.com/150?text=User"} 
                        alt="Profile" 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                    />
                </div>
                
                <div style={{ flex: 1 }}>
                    <label style={{marginBottom: '5px', display: 'block'}}>Change Profile Photo:</label>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '5px', width: '100%' }}
                    />
                    <small style={{color: '#666', display: 'block', marginTop: '5px'}}>
                        Upload a photo from your device.
                    </small>
                </div>
            </div>

            <div className="form-group">
              <label>Full Name:</label>
              <input
                type="text"
                name="name"
                value={settings.name}
                onChange={handleChange}
                placeholder="Your full name"
              />
            </div>

            <div className="form-group">
              <label>Email (readonly):</label>
              <input type="email" value={settings.email} disabled />
            </div>

            <div className="form-group">
              <label>Phone Number:</label>
              <input
                type="text"
                name="phone"
                value={settings.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Date of Birth:</label>
              <input
                type="date"
                name="dob"
                value={settings.dob}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>University:</label>
              <input
                type="text"
                name="university"
                value={settings.university}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Department:</label>
              <input
                type="text"
                name="department"
                value={settings.department}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Gender:</label>
              <select name="gender" value={settings.gender} onChange={handleChange}>
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Interests:</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
                {INTERESTS.map((item) => (
                  <label key={item} style={{ display: "flex", gap: "6px" }}>
                    <input
                      type="checkbox"
                      checked={settings.interests.includes(item)}
                      onChange={() => toggleInterest(item)}
                    />
                    {item}
                  </label>
                ))}
              </div>
            </div>

            <div className="form-group toggle-row">
              <label>Enable Notifications:</label>
              <input
                type="checkbox"
                name="notifications"
                checked={settings.notifications}
                onChange={handleChange}
              />
            </div>

            <button type="submit" className="save-btn" disabled={uploading}>
              {uploading ? "Uploading Image..." : "Save Changes"}
            </button>

            <button
              type="button"
              className="logout-btn"
              onClick={handleLogout}
              style={{ marginTop: "1rem", backgroundColor: "#ff4d4f", color: "#fff" }}
            >
              Logout
            </button>
          </form>

          {/* Password Change Form remains the same */}
          <div className="glass-card" style={{ maxWidth: 800 }}>
            <h3>Change Password</h3>
            <form onSubmit={handlePasswordChange} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div className="form-group">
                <label>Current Password:</label>
                <input type="password" name="currentPassword" value={passwordForm.currentPassword} onChange={onPasswordInput} />
              </div>
              <div className="form-group">
                <label>New Password:</label>
                <input type="password" name="newPassword" value={passwordForm.newPassword} onChange={onPasswordInput} />
              </div>
              <div className="form-group">
                <label>Confirm Password:</label>
                <input type="password" name="confirmPassword" value={passwordForm.confirmPassword} onChange={onPasswordInput} />
              </div>
              <button type="submit" className="save-btn">Change Password</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}