"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import CountUp from "@/components/motion/CountUp";

const EASE = [0.22, 1, 0.36, 1];

// Receipt-style summary. Purely decorative maths, deterministic per user.
export default function DamageReport({ username, report }) {
  const reduce = useReducedMotion();
  const { heat, level, stats } = report;

  return (
    <div className="relative">
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 20, rotate: -1.2 }}
        animate={{ opacity: 1, y: 0, rotate: -0.6 }}
        transition={{ duration: 0.8, ease: EASE, delay: 0.15 }}
        className="surface bg-[#fffdf8] p-6 sm:p-7 font-mono text-[13px] text-ink shadow-[0_18px_40px_-18px_rgba(20,20,20,0.25)] max-w-sm w-full"
      >
        <div className="text-center">
          <p className="text-[11px] tracking-[0.2em] text-ink-3">FLAMETHREAD™ ROAST RECEIPT</p>
          <p className="mt-1 text-ink">u/{username || "???"}</p>
        </div>

        <div className="my-4 border-t border-dashed border-ink/25" />

        <div className="flex items-center justify-between">
          <span className="text-ink-3">Cooked level</span>
          <span className="font-semibold">{level.emoji} {level.label}</span>
        </div>
        <div className="mt-2 h-2.5 rounded-full bg-ink/10 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#ffb199] via-flame to-[#a31d00] origin-left"
            initial={reduce ? false : { scaleX: 0 }}
            animate={{ scaleX: heat / 100 }}
            transition={{ duration: 1.4, ease: EASE, delay: 0.5 }}
            style={{ width: "100%" }}
          />
        </div>
        <p className="mt-1.5 text-[11px] text-ink-3 italic">{level.note}</p>

        <div className="my-4 border-t border-dashed border-ink/25" />

        <ul className="space-y-2.5">
          {stats.map((s, i) => (
            <li key={s.label} className="flex items-center justify-between gap-4">
              <span className="text-ink-2">{s.label}</span>
              <span className="tabular-nums font-semibold">
                <CountUp to={s.value} duration={1.2 + i * 0.15} />{s.suffix}
              </span>
            </li>
          ))}
        </ul>

        <div className="my-4 border-t border-dashed border-ink/25" />

        <div className="flex items-center justify-between font-semibold">
          <span>TOTAL EMOTIONAL DAMAGE</span>
          <span className="text-flame">
            <CountUp to={heat * 137} />
          </span>
        </div>
        <p className="mt-3 text-center text-[11px] text-ink-3">No refunds. No apologies. Thank you for being roasted.</p>

        {/* barcode */}
        <div className="mt-4 flex justify-center gap-[2px] h-8 items-stretch" aria-hidden="true">
          {Array.from({ length: 38 }).map((_, i) => (
            <span key={i} className="bg-ink" style={{ width: (i * 7 + heat) % 3 === 0 ? 3 : 1.5 }} />
          ))}
        </div>
      </motion.div>
    </div>
  );
}
