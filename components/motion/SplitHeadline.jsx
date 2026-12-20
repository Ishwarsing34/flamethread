"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

// Words slide up out of a mask, one after another.
export default function SplitHeadline({ lines, className = "", delay = 0.1 }) {
  const reduce = useReducedMotion();
  let i = 0;
  return (
    <h1 className={className}>
      {lines.map((line, li) => (
        <span key={li} className="block">
          {line.split(" ").map((word) => {
            const idx = i++;
            return (
              <React.Fragment key={idx}>
              <span className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
                <motion.span
                  className="inline-block"
                  initial={reduce ? false : { y: "110%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.9, delay: delay + idx * 0.07, ease: [0.22, 1, 0.36, 1] }}
                >
                  {word}
                </motion.span>
              </span>{" "}
              </React.Fragment>
            );
          })}
        </span>
      ))}
    </h1>
  );
}
