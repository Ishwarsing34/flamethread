"use client";

import { useEffect } from "react";

const AWAY = [
  "Come back. I'm not done judging you 👀",
  "Your roast is getting cold 🥶",
  "Hiding from the truth, huh? 🫣",
  "We saw that tab switch 👁️",
];

// Playful tab title while the tab is in the background.
export default function TitleFun() {
  useEffect(() => {
    let original = document.title;
    const onChange = () => {
      if (document.hidden) {
        original = document.title;
        document.title = AWAY[Math.floor(Math.random() * AWAY.length)];
      } else {
        document.title = original;
      }
    };
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);
  return null;
}
