import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../firebase";
import { doc, getDoc, getDocs, collection, query, where, setDoc } from "firebase/firestore";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🔍 Check if user is a society president in societies collection
  const checkSocietyPresident = async (userEmail) => {
    try {
      console.log("AuthContext: Checking society president for email:", userEmail);
      
      // Try multiple possible field names
      const queries = [
        query(collection(db, "societies"), where("presidential1", "==", userEmail)),
        query(collection(db, "societies"), where("presidentEmail", "==", userEmail)),
        query(collection(db, "societies"), where("presidentialEmail", "==", userEmail))
      ];
      
      let societyResult = null;
      
      for (const q of queries) {
        const snapshot = await getDocs(q);
        console.log(`Query result for ${q.where[1]}:`, snapshot.docs.length, "documents");
        
        if (!snapshot.empty) {
          societyResult = {
            doc: snapshot.docs[0],
            data: snapshot.docs[0].data(),
            id: snapshot.docs[0].id,
            field: q.where[1]
          };
          break;
        }
      }
      
      if (societyResult) {
        console.log("AuthContext: Society found:", societyResult);
        console.log("AuthContext: Society status:", societyResult.data.status);
        
        return {
          exists: true,
          societyData: societyResult.data,
          societyId: societyResult.id,
          isApproved: societyResult.data.status === "approved",
          matchedField: societyResult.field
        };
      }
      
      return { exists: false };
    } catch (error) {
      console.error("AuthContext: Error checking society president:", error);
      return { exists: false };
    }
  };

  // 🆕 Check if user is admin
  const checkAdminUser = async (userEmail) => {
    try {
      console.log("AuthContext: Checking admin for email:", userEmail);
      
      // Check if email matches admin pattern or exists in admin collection
      const adminQueries = [
        query(collection(db, "admins"), where("email", "==", userEmail)),
        query(collection(db, "users"), where("email", "==", userEmail), where("role", "==", "admin")),
        query(collection(db, "users"), where("email", "==", userEmail), where("role", "==", "Admin"))
      ];
      
      for (const q of adminQueries) {
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          console.log("AuthContext: Admin user found");
          return true;
        }
      }
      
      // Also check email pattern for admin
      if (userEmail.includes('admin') || userEmail.includes('administrator')) {
        console.log("AuthContext: Admin pattern detected in email");
        return true;
      }
      
      return false;
    } catch (error) {
      console.error("AuthContext: Error checking admin:", error);
      return false;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      console.log("🔄 AuthContext: Auth state changed", currentUser);
      
      if (currentUser) {
        setUser(currentUser);
        
        try {
          console.log("📥 AuthContext: Fetching user data for:", currentUser.uid);
          const userDoc = await getDoc(doc(db, "users", currentUser.uid));
          
          if (userDoc.exists()) {
            const userData = userDoc.data();
            console.log("📊 AuthContext: User data from Firestore:", userData);
            
            // 🎯 MAP YOUR FIRESTORE ROLES TO OUR APP ROLES
            let role = userData.role;
            if (role === "Society Head" || role === "society_head") {
              role = "society_head";
            } else if (role === "Admin" || role === "admin") {
              role = "admin";
            } else {
              role = "student";
            }
            
            console.log("🎯 AuthContext: Mapped role:", role);
            setUserRole(role);
            setUserData(userData);

            // 🆕 STORE USER INFO IN LOCALSTORAGE FOR INTROLOADER
            localStorage.setItem('adminUser', JSON.stringify({
              email: currentUser.email,
              role: role,
              uid: currentUser.uid
            }));
            
          } else {
            console.log("⚠️ AuthContext: No user document found, checking role...");
            
            // 🆕 CHECK ADMIN FIRST
            const isAdmin = await checkAdminUser(currentUser.email);
            if (isAdmin) {
              console.log("✅ AuthContext: User is admin");
              setUserRole('admin');
              setUserData({
                email: currentUser.email,
                role: 'admin',
                name: 'Administrator'
              });

              // Store admin info
              localStorage.setItem('adminUser', JSON.stringify({
                email: currentUser.email,
                role: 'admin',
                uid: currentUser.uid
              }));
              
            } else {
              // 🔍 Check if user is a society president in societies collection
              const societyCheck = await checkSocietyPresident(currentUser.email);
              
              if (societyCheck.exists) {
                console.log("🎯 AuthContext: User is society president, status:", societyCheck.isApproved ? "APPROVED" : "PENDING");
                
                if (societyCheck.isApproved) {
                  console.log("✅ AuthContext: Society is approved, creating user profile...");
                  
                  // Create user profile automatically
                  await setDoc(doc(db, "users", currentUser.uid), {
                    name: societyCheck.societyData.presidentialName || 
                          societyCheck.societyData.presidentName || 
                          "Society President",
                    email: currentUser.email,
                    role: "society_head",
                    societyId: societyCheck.societyId,
                    status: "approved",
                    createdAt: new Date(),
                    societyName: societyCheck.societyData.name,
                  });
                  
                  console.log("✅ AuthContext: User profile created for society president");
                  setUserRole('society_head');
                  setUserData({
                    name: societyCheck.societyData.presidentialName || societyCheck.societyData.presidentName || "Society President",
                    email: currentUser.email,
                    role: "society_head",
                    societyId: societyCheck.societyId,
                    societyName: societyCheck.societyData.name
                  });

                  // Store society head info
                  localStorage.setItem('adminUser', JSON.stringify({
                    email: currentUser.email,
                    role: 'society_head',
                    uid: currentUser.uid,
                    societyId: societyCheck.societyId,
                    societyName: societyCheck.societyData.name
                  }));
                  
                } else {
                  console.log("⏳ AuthContext: Society is pending approval");
                  setUserRole('student'); // Default role until approved
                  setUserData(null);
                  localStorage.removeItem('adminUser');
                }
              } else {
                console.log("⚠️ AuthContext: No society found for this email, using default role");
                setUserRole('student');
                setUserData(null);
                localStorage.removeItem('adminUser');
              }
            }
          }
        } catch (error) {
          console.error("❌ AuthContext: Error fetching user role:", error);
          setUserRole('student');
          setUserData(null);
          localStorage.removeItem('adminUser');
        }
      } else {
        console.log("👤 AuthContext: No user logged in");
        setUser(null);
        setUserRole(null);
        setUserData(null);
        localStorage.removeItem('adminUser');
        localStorage.removeItem('securityVerified');
        localStorage.removeItem('verifiedRole');
        localStorage.removeItem('verifiedEmail');
      }
      setLoading(false);
    });
    
    return unsubscribe;
  }, []);

  const value = {
    user,
    userRole,
    userData,
    loading,
    isAdmin: userRole === 'admin',
    isSocietyHead: userRole === 'society_head'
  };

  console.log("🎯 AuthContext: Current state", value);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};