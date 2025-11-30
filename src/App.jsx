import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

// Splash / Intro
import IntroLoader from "./pages/IntroLoader.jsx";
import AdminIntroLoader from "./pages/AdminIntroLoader.jsx"; 

// Auth
import './App.css'
import Login from "./Login.jsx"; 
import Signup from "./Signup.jsx";
import ForgotPassword from "./ForgotPassword.jsx";
import ResetPassword from "./ResetPassword.jsx";

// Student Pages
import StudentDashboard from "./pages/StudentDashboard.jsx";
import Events from "./pages/Events.jsx"; 
import Announcements from "./pages/Announcements.jsx";
import MySocieties from "./pages/MySocieties.jsx";
import Settings from "./pages/Settings.jsx";
import CommunitiesPage from "./pages/CommunitiesPage.jsx";

// President / Head Pages
import TeamAnalytics from "./pages/TeamAnalytics.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx"; 
import DynamicDashboard from "./pages/DynamicDashboard.jsx";
// 👇 IMPORT HEAD DASHBOARD HERE
import HeadDashboard from "./pages/HeadDashboard.jsx"; 
import EventManager from "./pages/EventManager.jsx";
import AnnouncementManager from "./pages/AnnouncementManager.jsx";
import Reports from "./pages/Reports.jsx"; 
import AdminFeedback from "./pages/AdminFeedback.jsx"; 
import SocietyFeedback from "./pages/SocietyFeedback.jsx"; 
import EventProposal from "./pages/EventProposal.jsx"; 
import EventAttendees from "./pages/EventAttendees.jsx";
import TeamChat from "./pages/TeamChat.jsx";

// Team Management Pages
import TeamManagement from "./pages/TeamManagement.jsx"; 
import TeamDetails from "./pages/TeamDetails.jsx";       

// Public Page
import LandingPage from "./pages/LandingPage.jsx";
import SocietyNotifications from './pages/SocietyNotifications.jsx';

// Components
import Logout from "./components/Logout.jsx"; 
import { AuthProvider } from "./components/authContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx"; 

function App() {
  return (
    <Router>
      <AuthProvider>
        <AnimatePresence mode="wait">
          <Routes>
            {/* --- PUBLIC ROUTES --- */}
            <Route path="/" element={<IntroLoader />} />
            <Route path="/admin-intro" element={<AdminIntroLoader />} />
            <Route path="/home" element={<LandingPage />} />

            {/* --- AUTH ROUTES --- */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/logout" element={<Logout />} />

            {/* --- STUDENT AREA (Protected) --- */}
            <Route path="/student-dashboard" element={<ProtectedRoute><StudentDashboard /></ProtectedRoute>} />
            <Route path="/events" element={<Events />} /> 
            <Route path="/announcements" element={<Announcements />} />
            <Route path="/my-societies" element={<MySocieties />} />
            <Route path="/communities" element={<CommunitiesPage />} />
            <Route path="/settings" element={<Settings />} />

            {/* --- SOCIETY HEAD / PRESIDENT AREA (Protected) --- */}
            <Route path="/dashboard" element={<ProtectedRoute><DynamicDashboard /></ProtectedRoute>} />
            
            {/* 👇 ADD THIS ROUTE TO FIX THE ERROR */}
            <Route path="/head-dashboard" element={<ProtectedRoute><HeadDashboard /></ProtectedRoute>} />

            <Route path="/team-analytics" element={<ProtectedRoute><TeamAnalytics /></ProtectedRoute>} />
            <Route path="/event-attendees" element={<ProtectedRoute><EventAttendees /></ProtectedRoute>} />
            <Route path="/team-chat" element={<ProtectedRoute><TeamChat /></ProtectedRoute>} />
            
            <Route path="/society-feedback" element={<ProtectedRoute><SocietyFeedback /></ProtectedRoute>} />
            <Route path="/event-proposal" element={<ProtectedRoute><EventProposal /></ProtectedRoute>} />
            
            <Route path="/team-management" element={<ProtectedRoute><TeamManagement /></ProtectedRoute>} />
            <Route path="/team-details" element={<ProtectedRoute><TeamDetails /></ProtectedRoute>} />
            <Route path="/society-notifications" element={<ProtectedRoute><SocietyNotifications /></ProtectedRoute>} />
            
            {/* --- ADMIN AREA (Protected) --- */}
            <Route path="/admin-dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin-feedback" element={<ProtectedRoute><AdminFeedback /></ProtectedRoute>} />

            {/* --- MANAGEMENT ROUTES (Shared) --- */}
            <Route path="/event-manager" element={<EventManager />} />
            <Route path="/announcement-manager" element={<AnnouncementManager />} />
            <Route path="/reports" element={<Reports />} />

          </Routes>
        </AnimatePresence>
      </AuthProvider>
    </Router>
  );
}

export default App;