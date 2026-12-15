import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App.jsx";
const Landing = React.lazy(() => import("./pages/LandingPage.jsx"));
const Intro = React.lazy(() => import("./pages/IntroLoader.jsx"));
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <React.Suspense fallback={<p>Loading…</p>}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/home" element={<Landing />} />
        <Route path="/intro" element={<Intro />} />
        <Route path="*" element={<App />} />
      </Routes>
    </React.Suspense>
  </BrowserRouter>,
);
