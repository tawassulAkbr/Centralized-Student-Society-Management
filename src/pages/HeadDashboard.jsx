import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { 
  collection, 
  query, 
  where, 
  getDocs 
} from "firebase/firestore";
import { db } from "../firebase";

// 👇 FIX: Import the main Sidebar, NOT HeadSidebar
import Sidebar from "../components/Sidebar"; 

import Topbar from "../components/Topbar";
import { 
  Plus, 
  Trash2, 
  CheckCircle, 
  PenTool, 
  Lightbulb, 
  ListTodo,
  Quote
} from "lucide-react";
import "../styles/HeadDashboard.css";




// 📝 Static Quotes Database (Simulating "Internet Quotes")
const LEADERSHIP_QUOTES = [
  { text: "Leadership is the capacity to translate vision into reality.", author: "Warren Bennis" },
  { text: "Innovation distinguishes between a leader and a follower.", author: "Steve Jobs" },
  { text: "The art of communication is the language of leadership.", author: "James Humes" },
  { text: "Do not follow where the path may lead. Go instead where there is no path and leave a trail.", author: "Ralph Waldo Emerson" },
  { text: "Management is doing things right; leadership is doing the right things.", author: "Peter Drucker" },
  { text: "Great leaders are not defined by the absence of weakness, but rather by the presence of clear strengths.", author: "John Zenger" },
  { text: "A leader is one who knows the way, goes the way, and shows the way.", author: "John C. Maxwell" }
];

export default function HeadDashboard() {
  const navigate = useNavigate();
  
  // 🏷️ State Management
  const [societyName, setSocietyName] = useState("Your Society");
  const [dailyQuote, setDailyQuote] = useState(LEADERSHIP_QUOTES[0]);
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState("");
  const [loading, setLoading] = useState(true);

  // 🔄 Load Data on Mount
  useEffect(() => {
    // 1. Random Quote
    setDailyQuote(LEADERSHIP_QUOTES[Math.floor(Math.random() * LEADERSHIP_QUOTES.length)]);

    // 2. Load Todos from LocalStorage
    const savedTodos = localStorage.getItem("head_todos");
    if (savedTodos) setTodos(JSON.parse(savedTodos));

    // 3. Fetch Society Name from Firebase
    const fetchSocietyDetails = async () => {
      const email = localStorage.getItem("verifiedEmail");
      if (!email) {
          setLoading(false);
          return;
      }

      try {
        const q = query(collection(db, "users"), where("email", "==", email));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
          const userData = querySnapshot.docs[0].data();
          // Assuming user doc has 'societyName' or 'teamName'
          setSocietyName(userData.societyName || userData.teamName || "Society Management");
        }
      } catch (error) {
        console.error("Error fetching society details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSocietyDetails();
  }, []);

  // 💾 Todo Handlers
  const addTodo = () => {
    if (!newTodo.trim()) return;
    const updatedTodos = [...todos, { id: Date.now(), text: newTodo, completed: false }];
    setTodos(updatedTodos);
    localStorage.setItem("head_todos", JSON.stringify(updatedTodos));
    setNewTodo("");
  };

  const deleteTodo = (id) => {
    const updatedTodos = todos.filter(t => t.id !== id);
    setTodos(updatedTodos);
    localStorage.setItem("head_todos", JSON.stringify(updatedTodos));
  };

  const toggleTodo = (id) => {
    const updatedTodos = todos.map(t => 
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    setTodos(updatedTodos);
    localStorage.setItem("head_todos", JSON.stringify(updatedTodos));
  };

  return (
    <div className="head-dashboard-wrapper">
      <Sidebar />
      <div className="head-dashboard-main">
        <Topbar />

        <motion.div
          className="head-dashboard-content"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* 🏛️ Header Section */}
          <header className="dashboard-header-modern">
            <div className="welcome-text">
              <h1>{loading ? "Loading..." : societyName}</h1>
              <p className="subtitle">Head Dashboard & Command Center</p>
            </div>
            <button className="logout-btn-modern" onClick={() => navigate("/logout")}>
              Sign Out
            </button>
          </header>

          {/* 💡 Daily Inspiration Quote */}
          <motion.div 
            className="quote-card glassy-panel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <div className="quote-icon"><Quote size={32} color="rgba(255,255,255,0.2)" /></div>
            <div className="quote-content">
              <h3>" {dailyQuote.text} "</h3>
              <span>— {dailyQuote.author}</span>
            </div>
          </motion.div>

          <div className="dashboard-grid-layout">
            
            {/* 🧠 "What's on your mind" -> Event Proposal */}
            <motion.div 
              className="action-card glassy-panel highlight-card"
              whileHover={{ scale: 1.01 }}
              transition={{ type: "spring", stiffness: 300 }}
              onClick={() => navigate("/event-proposal")}
            >
              <div className="card-top">
                <Lightbulb size={28} className="icon-glow" />
                <h2>What's on your mind?</h2>
              </div>
              <div className="fake-input-area">
                <span>Start drafting a new event proposal...</span>
                <PenTool size={18} />
              </div>
              <p className="card-hint">Click here to launch the Event Proposal Wizard</p>
            </motion.div>

            {/* ✅ Todo Bucket */}
            <motion.div 
              className="todo-card glassy-panel"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <div className="todo-header">
                <h3><ListTodo size={22} /> Todo Bucket</h3>
                <span className="todo-count">{todos.filter(t => !t.completed).length} Pending</span>
              </div>
              
              <div className="todo-input-group">
                <input 
                  type="text" 
                  placeholder="Add a new task..." 
                  value={newTodo}
                  onChange={(e) => setNewTodo(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addTodo()}
                />
                <button onClick={addTodo}><Plus size={20} /></button>
              </div>

              <div className="todo-list">
                {todos.length === 0 ? (
                  <div className="empty-state">No tasks yet. Stay productive! 🚀</div>
                ) : (
                  todos.map(todo => (
                    <div key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
                      <div className="todo-left" onClick={() => toggleTodo(todo.id)}>
                        <CheckCircle size={18} className={todo.completed ? 'check-active' : 'check-inactive'} />
                        <span>{todo.text}</span>
                      </div>
                      <button className="delete-btn" onClick={() => deleteTodo(todo.id)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </motion.div>

          </div>
        </motion.div>
      </div>
    </div>
  );
}

<motion.div 
  className="glassy-panel"
  whileHover={{ scale: 1.02 }}
  style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}
  onClick={() => navigate("/teamanalytics")} 
>
   <h3 style={{margin:0}}>📊 View Analytics</h3>
   <p style={{color:'#aaa', fontSize:'0.9rem'}}>Check team performance & stats</p>
</motion.div>