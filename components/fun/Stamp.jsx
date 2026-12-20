"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

// A rubber stamp that slams onto the page.
export default function Stamp({ text = "CERTIFIED COOKED", className = "" }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      aria-hidden="true"
      initial={reduce ? false : { scale: 2.6, opacity: 0, rotate: -4 }}
      animate={{ scale: 1, opacity: 0.92, rotate: -11 }}
      transition={{ type: "spring", stiffness: 420, damping: 18, delay: 0.9 }}
      className={`inline-block select-none rounded-md border-[3px] border-flame/80 text-flame/90 px-3 py-1 font-mono font-bold tracking-[0.18em] text-sm sm:text-base uppercase [mix-blend-mode:multiply] shadow-[inset_0_0_0_2px_rgba(255,75,31,0.15)] ${className}`}
      style={{ maskImage: "radial-gradient(circle at 20% 30%, #000 60%, rgba(0,0,0,0.75))" }}
    >
      {text}
    </motion.div>
  );
}
