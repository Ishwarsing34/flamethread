"use client";

import React, { useRef } from "react";

// Card with a soft cursor-following highlight (pure CSS vars, no re-renders).
export default function SpotlightCard({ children, className = "" }) {
  const ref = useRef(null);
  return (
    <div
      ref={ref}
      onPointerMove={(e) => {
        const r = ref.current.getBoundingClientRect();
        ref.current.style.setProperty("--mx", `${e.clientX - r.left}px`);
        ref.current.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      className={`spotlight relative surface overflow-hidden ${className}`}
    >
      <div className="relative z-10 h-full flex flex-col">{children}</div>
    </div>
  );
}
