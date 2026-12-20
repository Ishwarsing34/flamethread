import React from "react";

// Flamethread mark: ink tile, white flame, ember core. Same artwork as app/icon.svg.
export default function Logo({ size = 24, className = "" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="Flamethread"
    >
      <rect width="32" height="32" rx="8" fill="#141414" />
      <path d="M16 4.8c1.3 4.5 7 7.3 7 12.9a7 7 0 0 1-14 0c0-2.6 1.1-4.3 2.5-5.8.3 1.7 1.1 2.8 2.1 3.3C13.3 11.4 14 8 16 4.8z" fill="#ffffff" />
      <path d="M16 16.4c1 1.7 2.8 2.8 2.8 4.7a2.8 2.8 0 0 1-5.6 0c0-1.9 1.8-3 2.8-4.7z" fill="#ff4b1f" />
    </svg>
  );
}
