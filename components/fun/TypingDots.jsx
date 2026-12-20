"use client";

import React from "react";

export default function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1 h-5" aria-label="typing">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-ink-3 animate-bounce"
          style={{ animationDelay: `${i * 0.14}s`, animationDuration: "0.9s" }}
        />
      ))}
    </span>
  );
}
