"use client";

import React from "react";
import { motion } from "framer-motion";

const NOTES = [
  { text: "mom, get the camera 📸", cls: "-top-5 -left-2 lg:-left-10 bg-[#fff3a8]", rot: -7 },
  { text: "not financial advice 💸", cls: "top-24 -right-2 lg:-right-12 bg-[#ffd3c4]", rot: 6 },
  { text: "u/you are next 👀", cls: "-bottom-4 left-8 lg:left-16 bg-[#d6f2ff]", rot: -3 },
];

// Draggable sticky notes around the hero window. Decorative, hidden on small screens.
export default function Stickers() {
  return (
    <div className="hidden md:block absolute inset-0 pointer-events-none" aria-hidden="true">
      {NOTES.map((n, i) => (
        <motion.div
          key={n.text}
          drag
          dragMomentum={false}
          initial={{ opacity: 0, scale: 0.6, rotate: n.rot * 3 }}
          whileInView={{ opacity: 1, scale: 1, rotate: n.rot }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 240, damping: 14, delay: 0.6 + i * 0.15 }}
          whileHover={{ scale: 1.08, rotate: 0 }}
          whileDrag={{ scale: 1.15, cursor: "grabbing", zIndex: 30 }}
          className={`absolute z-20 pointer-events-auto cursor-grab select-none px-3.5 py-2.5 text-[13px] font-medium text-ink rounded-[3px] shadow-[0_8px_18px_-6px_rgba(20,20,20,0.3)] ${n.cls}`}
        >
          {n.text}
        </motion.div>
      ))}
    </div>
  );
}
