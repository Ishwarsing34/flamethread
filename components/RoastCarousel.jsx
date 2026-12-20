"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const REACTION_LABEL = {
  Angry: "Furious",
  Sad: "Hurt",
  Defensive: "Defensive",
  Nerdy: "Actually…",
};

export default function RoastCarousel({ roasts }) {
  const [active, setActive] = useState(0);
  const [shuffled, setShuffled] = useState([]);

  useEffect(() => {
    if (roasts && roasts.length > 0) {
      setShuffled([...roasts].sort(() => Math.random() - 0.5));
    }
  }, [roasts]);

  const go = useCallback(
    (dir) => {
      if (shuffled.length === 0) return;
      setActive((cur) => (cur + dir + shuffled.length) % shuffled.length);
    },
    [shuffled.length]
  );

  useEffect(() => {
    if (shuffled.length === 0) return;
    const timer = setInterval(() => go(1), 10000);
    return () => clearInterval(timer);
  }, [shuffled.length, active, go]);

  if (shuffled.length === 0) return null;
  const r = shuffled[active];

  return (
    <div>
      <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={active}
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -24 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-4"
      >
        {/* the roast */}
        <article className="surface p-7 sm:p-9 flex flex-col justify-between min-h-[320px]">
          <div>
            <div className="flex items-center gap-3 mb-7">
              <div className="w-10 h-10 rounded-full bg-wash border border-line flex items-center justify-center text-lg">
                {r.emoji}
              </div>
              <div className="leading-tight">
                <div className="text-[15px] font-medium text-ink">{r.username}</div>
                <div className="font-mono text-xs text-ink-3 mt-0.5">
                  Roast level · <span className="text-flame">{r.roastLevel}</span>
                </div>
              </div>
            </div>

            <p className="text-lg sm:text-[21px] leading-[1.5] tracking-[-0.015em] text-ink">
              “{r.roast}”
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 mt-8">
            {r.tags.map((tag) => (
              <span key={tag} className="px-2 py-1 rounded-md border border-line bg-wash font-mono text-[11px] text-ink-2">
                {tag}
              </span>
            ))}
          </div>
        </article>

        {/* the reaction */}
        <aside className="surface bg-wash p-7 flex flex-col justify-between min-h-[220px]">
          <div>
            <p className="eyebrow mb-4">Their reaction.</p>
            <p className="text-ink-2 leading-relaxed">{r.reaction}</p>
          </div>
          <div className="mt-8 flex items-center gap-2 text-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-flame" />
            <span className="text-ink font-medium">{REACTION_LABEL[r.reactionSentiment] || "Stunned"}</span>
            <span className="text-ink-3">· just now</span>
          </div>
        </aside>
      </motion.div>
      </AnimatePresence>

      <div className="mt-5 flex items-center justify-between">
        <span className="font-mono text-xs text-ink-3">
          {active + 1} / {shuffled.length}
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => go(-1)}
            aria-label="Previous roast"
            className="w-9 h-9 rounded-full border border-line flex items-center justify-center text-ink-2 hover:text-ink hover:bg-wash transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} />
          </button>
          <button
            onClick={() => go(1)}
            aria-label="Next roast"
            className="w-9 h-9 rounded-full border border-line flex items-center justify-center text-ink-2 hover:text-ink hover:bg-wash transition-colors cursor-pointer"
          >
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
