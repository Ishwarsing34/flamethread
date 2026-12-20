"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";

// Emoji that float up from the bottom when you answer a question.
export default function Pops({ items }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      <AnimatePresence>
        {items.map((p) => (
          <motion.span
            key={p.id}
            initial={{ y: 0, opacity: 0, scale: 0.4, rotate: 0 }}
            animate={{ y: -260 - p.lift, opacity: [0, 1, 1, 0], scale: [0.4, 1.3, 1, 0.9], rotate: p.spin }}
            transition={{ duration: 1.6, ease: "easeOut" }}
            className="absolute bottom-24 text-4xl"
            style={{ left: `${p.x}%` }}
          >
            {p.emoji}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}
