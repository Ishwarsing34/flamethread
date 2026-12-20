"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from "framer-motion";
import Logo from "./Logo";

const NAV = [
  { label: "Home", active: false },
  { label: "Roasts", active: true },
  { label: "Subreddits", active: false },
  { label: "Strengths", active: false },
  { label: "Weaknesses", active: false },
  { label: "Love life", active: false },
];

const ROWS = [
  {
    user: "CryptoGod_69",
    sub: "r/WallStreetBets",
    level: "Critical",
    line: "Lost the seed phrase in 2021 and calls it a long-term hold.",
    karma: "−412",
  },
  {
    user: "GymRat_Chad",
    sub: "r/bodybuilding",
    level: "Steroid-fueled",
    line: "Posts form checks purely to fish for compliments.",
    karma: "12.4k",
  },
  {
    user: "TravelBabe_99",
    sub: "r/digitalnomad",
    level: "Cringe",
    line: "Six months in one Bali hostel, funded by a parental allowance.",
    karma: "3.1k",
  },
  {
    user: "Relationship_Guru_247",
    sub: "r/relationship_advice",
    level: "Single pringle",
    line: "Longest relationship was with a sourdough starter.",
    karma: "980",
  },
  {
    user: "IncelTears_Warrior",
    sub: "r/AskReddit",
    level: "Touch grass",
    line: "18 hours a day of debate. Love life is a 404.",
    karma: "−57",
  },
];

const levelStyle = {
  Critical: "bg-red-50 text-red-600 border-red-100",
  "Steroid-fueled": "bg-orange-50 text-orange-600 border-orange-100",
  Cringe: "bg-amber-50 text-amber-700 border-amber-100",
  "Single pringle": "bg-pink-50 text-pink-600 border-pink-100",
  "Touch grass": "bg-emerald-50 text-emerald-700 border-emerald-100",
};

export default function ProductWindow() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  // Window starts tilted back and settles flat as it reaches centre screen.
  const rotateX = useTransform(p, [0, 1], [reduce ? 0 : 16, 0]);
  const scale = useTransform(p, [0, 1], [reduce ? 1 : 0.94, 1]);
  const y = useTransform(p, [0, 1], [reduce ? 0 : 40, 0]);

  return (
    <div ref={ref} style={{ perspective: 1400 }}>
    <motion.div
      style={{ rotateX, scale, y, transformOrigin: "50% 0%" }}
      className="relative rounded-2xl border border-line bg-white shadow-window overflow-hidden text-left select-none will-change-transform"
      aria-hidden="true"
    >
      {/* window chrome */}
      <div className="flex items-center gap-2 px-4 h-10 border-b border-line bg-wash">
        <span className="w-2.5 h-2.5 rounded-full bg-[#e5e5e5]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#e5e5e5]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#e5e5e5]" />
        <span className="ml-3 font-mono text-[11px] text-ink-3">flamethread.app / roasts</span>
      </div>

      <div className="flex min-h-[340px] sm:min-h-[420px]">
        {/* sidebar */}
        <aside className="hidden sm:flex flex-col w-52 shrink-0 border-r border-line bg-wash p-3 gap-0.5">
          <div className="flex items-center gap-2 px-2 py-1.5 mb-3">
            <Logo size={20} />
            <span className="text-[13px] font-medium text-ink">Flamethread</span>
          </div>
          {NAV.map((n) => (
            <div
              key={n.label}
              className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-[13px] ${
                n.active ? "bg-white border border-line text-ink font-medium shadow-[0_1px_1px_rgba(0,0,0,0.03)]" : "text-ink-2 border border-transparent"
              }`}
            >
              <span className={`w-3.5 h-3.5 rounded-[4px] border ${n.active ? "border-ink bg-ink/10" : "border-[#d4d4d4]"}`} />
              {n.label}
            </div>
          ))}
          <div className="mt-auto flex items-center gap-2 px-2 py-1.5 text-[12px] text-ink-3">
            <span className="font-mono">⌘K</span> Quick roast
          </div>
        </aside>

        {/* main table */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between px-4 h-11 border-b border-line">
            <div className="flex items-center gap-2 text-[13px] font-medium text-ink">
              Roasts <span className="font-mono text-[11px] text-ink-3 font-normal">· 5</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-1 rounded-md border border-line text-[12px] text-ink-2">Filter</span>
              <span className="px-2 py-1 rounded-md bg-ink text-white text-[12px]">+ New roast</span>
            </div>
          </div>

          <div className="grid grid-cols-[1.1fr_auto] sm:grid-cols-[1.1fr_1.7fr_auto_auto] gap-x-4 px-4 py-2 border-b border-line text-[11px] text-ink-3 font-mono">
            <span>Username</span>
            <span className="hidden sm:block">Verdict</span>
            <span>Level</span>
            <span className="hidden sm:block text-right">Karma</span>
          </div>

          {ROWS.map((r, idx) => (
            <motion.div
              key={r.user}
              initial={reduce ? false : { opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.5 + idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-[1.1fr_auto] sm:grid-cols-[1.1fr_1.7fr_auto_auto] gap-x-4 items-center px-4 py-3 border-b border-line-2 text-[13px] hover:bg-wash transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#e9e9e7] to-[#d7d7d4] shrink-0" />
                <div className="min-w-0">
                  <div className="truncate font-medium text-ink">u/{r.user}</div>
                  <div className="truncate text-[11px] text-ink-3 font-mono">{r.sub}</div>
                </div>
              </div>
              <div className="hidden sm:block truncate text-ink-2">{r.line}</div>
              <span className={`justify-self-start px-2 py-0.5 rounded-md border text-[11px] font-medium whitespace-nowrap ${levelStyle[r.level]}`}>
                {r.level}
              </span>
              <span className="hidden sm:block text-right font-mono text-[12px] text-ink-2">{r.karma}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
    </div>
  );
}
