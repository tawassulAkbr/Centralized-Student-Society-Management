import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

// Splash / Intro
import IntroLoader from "./pages/IntroLoader";

// Auth
import './App.css'
import Login from "./Login";
import Signup from "./Signup";
import ForgotPassword from "./ForgotPassword";
import ResetPassword from "./ResetPassword";
import AdminIntroLoader from "./pages/AdminIntroLoader";

// Student Pages
import StudentDashboard from "./pages/StudentDashboard";
import Events from "./pages/Events";
import Announcements from "./pages/Announcements";
import MySocieties from "./pages/MySocieties";
import Settings from "./pages/Settings";
import CommunitiesPage from "./pages/CommunitiesPage";

// President / Head Pages
import TeamAnalytics from "./pages/TeamAnalytics";
import Teams from "./pages/Teams";
import TeamDetails from "./pages/TeamDetails";
import TeamManagement from "./pages/TeamManagement";
import EventManager from "./pages/EventManager";
import AnnouncementManager from "./pages/AnnouncementManager";
import Reports from "./pages/Reports";

// Public Page
import LandingPage from "./pages/LandingPage";

// NEW – centralized logout
import Logout from "./components/Logout";

// Protected Route & Auth Context
import { AuthProvider } from "./components/authContext.jsx";
import ProtectedRoute from "./components/protectedRoute";

function App() {
  return (
    <Router>
      <AuthProvider>
        <AnimatePresence mode="wait">
          <Routes>
            {/* Splash / Intro */}
            <Route path="/" element={<IntroLoader />} />
            <Route path="/admin-intro" element={<AdminIntroLoader />} />

            {/* Auth */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* 🔒 Global logout route */}
            <Route path="/logout" element={<Logout />} />

            {/* Student Area (Protected) */}
            <Route
              path="/student-dashboard"
              element={
                <ProtectedRoute>
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="/events" element={<Events />} />
            <Route path="/announcements" element={<Announcements />} />
            <Route path="/my-societies" element={<MySocieties />} />
            <Route path="/communities" element={<CommunitiesPage />} />
            <Route path="/settings" element={<Settings />} />

            {/* President / Head Area */}
            <Route
              path="/admin-dashboard"
              element={
                <ProtectedRoute>
                  <TeamAnalytics />
                </ProtectedRoute>
              }
            />
            <Route
              path="/team-analytics"
              element={
                <ProtectedRoute>
                  <TeamAnalytics />
                </ProtectedRoute>
              }
            />
            <Route path="/teams" element={<Teams />} />
            <Route path="/teams/:teamId" element={<TeamDetails />} />
            <Route path="/team-details" element={<TeamDetails />} />
            <Route path="/team-management" element={<TeamManagement />} />
            <Route path="/event-manager" element={<EventManager />} />
            <Route path="/announcement-manager" element={<AnnouncementManager />} />
            <Route path="/reports" element={<Reports />} />

            {/* Public */}
            <Route path="/home" element={<LandingPage />} />
          </Routes>
        </AnimatePresence>
      </AuthProvider>
    </Router>
  );
}

export default App;