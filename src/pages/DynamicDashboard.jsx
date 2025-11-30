import React from "react";
import { useAuth } from "../components/authContext";
import TeamAnalytics from "./TeamAnalytics";
import AdminDashboard from "./AdminDashboard";

export default function DynamicDashboard() {
  const { user, userRole, loading, userData } = useAuth();

  console.log("🎯 DynamicDashboard - Props:", { user, userRole, loading, userData });

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: 'radial-gradient(circle at top left, #0a0a1a, #111133 60%, #060612 100%)',
        color: 'white',
        fontSize: '1.2rem'
      }}>
        🔄 Loading user data...
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: 'radial-gradient(circle at top left, #0a0a1a, #111133 60%, #060612 100%)',
        color: 'white',
        fontSize: '1.2rem'
      }}>
        ❌ No user found. Please log in.
      </div>
    );
  }

  console.log("🎯 DynamicDashboard - Final decision:");
  console.log("   - User Role:", userRole);
  console.log("   - Is Admin:", userRole === 'admin');
  console.log("   - Is Society Head:", userRole === 'society_head');

  // Render based on role
  if (userRole === 'admin') {
    console.log("🎯 Rendering AdminDashboard");
    return <AdminDashboard />;
  } else if (userRole === 'society_head') {
    console.log("🎯 Rendering TeamAnalytics (society head)");
    return <TeamAnalytics />;
  } else {
    console.log("🎯 User role not authorized for dashboard, redirecting...");
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: 'radial-gradient(circle at top left, #0a0a1a, #111133 60%, #060612 100%)',
        color: 'white',
        fontSize: '1.2rem',
        textAlign: 'center'
      }}>
        <div>
          <h2>🚫 Access Denied</h2>
          <p>Your role "{userData?.role || userRole}" doesn't have access to this dashboard.</p>
          <p>Redirecting to student dashboard...</p>
          <button 
            onClick={() => window.location.href = '/student-dashboard'}
            style={{
              background: '#6a6aff',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '5px',
              marginTop: '20px',
              cursor: 'pointer'
            }}
          >
            Go to Student Dashboard
          </button>
        </div>
      </div>
    );
  }
}