"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const LINES = [
  ["karma_farmer_42", "got called out for reposting a repost"],
  ["definitely_not_a_bot", "was asked to prove it"],
  ["touch_grass_pls", "was told to touch grass. Ironic."],
  ["crypto_bro_9000", "learned what 'diversify' means"],
  ["gym_rat_chad", "was roasted for a 4th 'form check'"],
  ["um_actually_guy", "was corrected. By a robot."],
  ["sleep_is_optional", "was found posting at 3:47am. Again."],
  ["main_character_mike", "is, in fact, a side character"],
];

export default function LiveFeed() {
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % LINES.length), 3200);
    return () => clearInterval(t);
  }, []);

  const [user, what] = LINES[i];

  return (
    <div className="mt-5 h-7 flex items-center justify-center overflow-hidden" aria-live="off">
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={i}
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="text-[13px] text-ink-2 flex items-center gap-2"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full rounded-full bg-flame opacity-60 animate-ping" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-flame" />
          </span>
          <span className="font-mono text-ink">u/{user}</span> {what}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
