import React, { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { mount } from "../web/workspace.js";
import css from "../web/style.css?inline";

export default function App() {
  const ref = useRef(null);
  const location = useLocation();
  useEffect(() => mount(ref.current), [location.pathname, location.search]);
  return (
    <>
      <style>{css}</style>
      <div ref={ref} />
    </>
  );
}
