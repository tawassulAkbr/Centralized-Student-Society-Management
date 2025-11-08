import React from "react";
import { motion } from "framer-motion";

/**
 * 🎞️ PAGE TRANSITION WRAPPER — SocioSphere
 * ---------------------------------------------------------
 * Reusable component for fade + slide transitions
 * when navigating between routes.
 *
 * Usage:
 *  Wrap your main content like:
 *   <PageTransition>
 *      <YourPageContent />
 *   </PageTransition>
 */

export default function PageTransition({ children }) {
  return (
    <motion.div
      className="page-transition"
      initial={{ opacity: 0, y: 20 }}   // 🌀 Starts slightly below and transparent
      animate={{ opacity: 1, y: 0 }}   // 💫 Fades + slides up into place
      exit={{ opacity: 0, y: -20 }}    // 🚪 Exits upward when route changes
      transition={{ duration: 0.9, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
  {filteredEvents.map((event) => (
  <motion.div
    key={event.id}
    className="event-card glass-card"
    whileHover={{ scale: 1.04, y: -5 }}  // 🧊 Lift up on hover
    transition={{ type: "spring", stiffness: 250 }}
  >
    ...
  </motion.div>
))}
}
