"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Reveal } from "@/components/motion/Reveal";

const faqItems = [
  {
    q: "How does this black magic work?",
    a: "We pull your public comments and posts, find the communities you live in and the things you say when nobody is watching, and an AI writes a personalised reality check from it.",
  },
  {
    q: "Is my data safe?",
    a: "We only read what is already public on your profile. We don't want your data. Have you seen your post history? It's mostly cat memes and bad financial advice.",
  },
  {
    q: "Is it really free?",
    a: "$0. Your ego, however, will be billed separately.",
  },
  {
    q: "Can I roast my ex / boss / mom?",
    a: "Technically yes, if their account is public. Morally, that's between you and your group chat. Private or suspended accounts are safe from us.",
  },
  {
    q: "Why is it so mean?",
    a: "It's satire. The model is told to be sharp about your Reddit habits, not about you as a person. If it hits too close to home, close the tab and touch grass.",
  },
  {
    q: "Can I share my roast?",
    a: "Yes. Every roast has its own link. Send it to the group chat, or to your mom so she finally understands why you're single.",
  },
];

export default function FAQ() {
  const [open, setOpen] = useState(null);

  return (
    <section id="faq" className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-24 sm:py-32">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.6fr] gap-10 lg:gap-20">
        <div>
          <p className="eyebrow mb-4">FAQ.</p>
          <Reveal as="h2" className="text-4xl sm:text-5xl font-medium tracking-[-0.035em] leading-[1.05] text-ink">
            Any questions?
          </Reveal>
          <p className="mt-4 text-ink-2 max-w-sm leading-relaxed">
            Everything you wanted to ask before handing over your username.
          </p>
        </div>

        <div className="border-t border-line">
          {faqItems.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q} className="border-b border-line">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-6 py-5 text-left cursor-pointer group"
                >
                  <span className="text-[17px] sm:text-lg font-medium tracking-[-0.015em] text-ink group-hover:text-black">
                    {item.q}
                  </span>
                  <span
                    className={`shrink-0 w-7 h-7 rounded-full border border-line flex items-center justify-center text-ink-2 transition-transform duration-300 ${
                      isOpen ? "rotate-45 bg-wash" : ""
                    }`}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="a"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pb-6 pr-12 text-ink-2 leading-relaxed">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
