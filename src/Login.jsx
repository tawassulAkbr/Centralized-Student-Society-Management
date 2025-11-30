import React, { useState } from "react";
import "./Login.css";
import bgImage from "./assets/bg.jpg";
import { useNavigate } from "react-router-dom";
import { auth, db, googleProvider } from "./firebase";
import { 
  signInWithEmailAndPassword, 
  signInWithPopup 
} from "firebase/auth";
import { 
  doc, 
  getDoc, 
  setDoc, 
  getDocs, 
  collection, 
  query, 
  where 
} from "firebase/firestore";

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // 🔍 Check society by EMAIL
  const checkSocietyByEmail = async (email) => {
    const q = query(
      collection(db, "societies"),
      where("presidentEmail", "==", email)
    );

    const snap = await getDocs(q);

    if (!snap.empty) {
      const docSnap = snap.docs[0];
      return {
        exists: true,
        id: docSnap.id,
        data: docSnap.data()
      };
    }
    return { exists: false };
  };

  // 🔍 Check society by UID
  const checkSocietyByUID = async (uid) => {
    const societyRef = doc(db, "societies", uid);
    const snap = await getDoc(societyRef);

    if (snap.exists()) {
      return {
        exists: true,
        id: uid,
        data: snap.data()
      };
    }
    return { exists: false };
  };

  // 🔐 LOGIN SUBMIT HANDLER
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Hardcoded admin
      if (
        formData.email === "tawassala13@gmail.com" &&
        formData.password === "qwerty123"
      ) {
        localStorage.setItem(
          "adminUser",
          JSON.stringify({ email: formData.email, role: "admin" })
        );
        alert("Admin verified!");
        navigate("/admin-intro");
        return;
      }

      // Firebase login
      const userCred = await signInWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );

      const user = userCred.user;

      // Check society by UID first
      let societyCheck = await checkSocietyByUID(user.uid);

      // If UID not found, check by email
      if (!societyCheck.exists) {
        societyCheck = await checkSocietyByEmail(user.email);
      }

      // HANDLE SOCIETY HEAD LOGIN
      if (societyCheck.exists) {
        const sData = societyCheck.data;

        if (sData.status !== "approved") {
          alert("Your society is pending approval!");
          await auth.signOut();
          return;
        }

        // Create user profile inside /users
        await setDoc(doc(db, "users", user.uid), {
          name: sData.presidentName,
          email: user.email,
          role: "Society Head",
          societyId: societyCheck.id,
          status: "approved",
          createdAt: new Date(),
          societyName: sData.name,
        });

        localStorage.setItem(
          "adminUser",
          JSON.stringify({
            email: user.email,
            role: "society_head",
            uid: user.uid,
            societyId: societyCheck.id
          })
        );

        console.log("Society Head login successful, redirecting to admin-intro");
        alert("Society Head login successful!");
        navigate("/admin-intro"); // Redirect to admin-intro for security verification
        return;
      }

      // NORMAL USER: Check /users collection
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        alert("No user profile found. Contact admin.");
        await auth.signOut();
        return;
      }

      const data = userSnap.data();

      // Role-based redirects
      switch (data.role) {
        case "Student":
          navigate("/student-dashboard");
          break;

        case "Admin":
          localStorage.setItem(
            "adminUser",
            JSON.stringify({ email: user.email, role: "admin", uid: user.uid })
          );
          navigate("/admin-intro");
          break;

        case "Society Team Member":
          navigate("/my-societies");
          break;

        default:
          navigate("/student-dashboard");
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 🌐 Google Login Handler
  const handleGoogleLogin = async () => {
    try {
      setLoading(true);

      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // Society Head login — email check only (Google UID won't match)
      const societyCheck = await checkSocietyByEmail(user.email);

      if (societyCheck.exists) {
        const sData = societyCheck.data;

        if (sData.status !== "approved") {
          alert("Your society is pending approval!");
          await auth.signOut();
          return;
        }

        await setDoc(doc(db, "users", user.uid), {
          name: sData.presidentName,
          email: user.email,
          role: "Society Head",
          societyId: societyCheck.id,
          createdAt: new Date(),
        });

        localStorage.setItem(
          "adminUser",
          JSON.stringify({
            email: user.email,
            role: "society_head",
            uid: user.uid
          })
        );

        alert("Society Head Login Successful!");
        navigate("/admin-intro");
        return;
      }

      // Otherwise student or admin or team
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        await setDoc(userRef, {
          name: user.displayName,
          email: user.email,
          role: "Student",
          createdAt: new Date(),
        });
        navigate("/student-dashboard");
      } else {
        const data = userSnap.data();
        navigate(
          data.role === "Admin"
            ? "/admin-intro"
            : data.role === "Society Team Member"
            ? "/my-societies"
            : "/student-dashboard"
        );
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page" style={{ backgroundImage: `url(${bgImage})` }}>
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
            disabled={loading}
          />

          <label>Password:</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            disabled={loading}
          />

          <button
            type="button"
            className="forget-btn"
            onClick={() => navigate("/forgot-password")}
            disabled={loading}
          >
            Forget Password?
          </button>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? "LOGGING IN..." : "LOGIN"}
          </button>
        </form>

        <div className="or-divider">
          <span>OR</span>
        </div>

        <button
          onClick={handleGoogleLogin}
          className="login-btn google-btn"
          disabled={loading}
        >
          Login with Google
        </button>

        <p className="signup-text">
          DON'T HAVE AN ACCOUNT?
          <button
            className="signup-btn"
            onClick={() => navigate("/signup")}
            disabled={loading}
          >
            SIGN UP
          </button>
        </p>
      </div>
    </div>
  );
}