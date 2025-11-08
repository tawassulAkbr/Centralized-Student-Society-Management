// 🌐 Core Imports
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

// 🚀 Splash Pages
import IntroLoader from "./pages/IntroLoader";            // Student/General Splash
import AdminIntroLoader from "./pages/AdminIntroLoader";  // President/Head Intro

// 🧩 Authentication Pages
import Login from "./Login";
import Signup from "./Signup";
import ForgotPassword from "./ForgotPassword";
import ResetPassword from "./ResetPassword";

// 🎓 Student Pages
import StudentDashboard from "./pages/StudentDashboard";
import Events from "./pages/Events";
import Announcements from "./pages/Announcements";
import MySocieties from "./pages/MySocieties";
import Settings from "./pages/Settings";
import CommunitiesPage from "./pages/CommunitiesPage";

// 👑 President / Head Management Pages
import TeamAnalytics from "./pages/TeamAnalytics";            // 📈 analytical
import Teams from "./pages/Teams";                            // 👥 teams list
import TeamDetails from "./pages/TeamDetails";                // 👤 team detail
import TeamManagement from "./pages/TeamManagement";          // 🧭 org roles mgmt
import EventManager from "./pages/EventManager";              // 📅 event manager
import AnnouncementManager from "./pages/AnnouncementManager";// 📢 announcements
import Reports from "./pages/Reports";                        // 📑 reports

// 🌍 Public / Landing Page (optional)
import LandingPage from "./pages/LandingPage";

/**
 * 🧭 SOCIOSPHERE ROUTER CONFIGURATION
 * - Smooth page transitions via AnimatePresence
 * - Student area + President/Head area
 * - Admin dashboard alias points to TeamAnalytics for now
 */
function App() {
  return (
    <Router>
      <AnimatePresence mode="wait">
        <Routes>
          {/* 🚀 SPLASH / INTRO */}
          <Route path="/" element={<IntroLoader />} />
          <Route path="/admin-intro" element={<AdminIntroLoader />} />

          {/* 🔐 AUTH */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* 🎓 STUDENT AREA */}
          <Route path="/student-dashboard" element={<StudentDashboard />} />
          <Route path="/events" element={<Events />} />
          <Route path="/announcements" element={<Announcements />} />
          <Route path="/my-societies" element={<MySocieties />} />
          <Route path="/communities" element={<CommunitiesPage />} />
          <Route path="/settings" element={<Settings />} />

          {/* 👑 PRESIDENT / HEAD AREA */}
          {/* “dashboard head” → alias to analytics for now */}
          <Route path="/admin-dashboard" element={<TeamAnalytics />} />
          <Route path="/team-analytics" element={<TeamAnalytics />} />
          <Route path="/teams" element={<Teams />} />
          {/* dynamic details (e.g., /teams/event-planning) */}
          <Route path="/teams/:teamId" element={<TeamDetails />} />
          {/* keep a non-dynamic detail route too, if you’re linking directly */}
          <Route path="/team-details" element={<TeamDetails />} />
          <Route path="/team-management" element={<TeamManagement />} />
          <Route path="/event-manager" element={<EventManager />} />
          <Route path="/announcement-manager" element={<AnnouncementManager />} />
          <Route path="/reports" element={<Reports />} />

          {/* 🌍 PUBLIC */}
          <Route path="/home" element={<LandingPage />} />
        </Routes>
      </AnimatePresence>
    </Router>
  );
}

export default App;
