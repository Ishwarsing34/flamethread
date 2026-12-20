"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useReducedMotion } from "framer-motion";

const EmberField = dynamic(() => import("./EmberField"), { ssr: false });

// Only mounts the WebGL scene on capable, motion-OK, non-tiny screens.
export default function EmberFieldLazy() {
  const reduce = useReducedMotion();
  const [ok, setOk] = useState(false);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    const wide = window.matchMedia("(min-width: 768px)").matches;
    const lowCpu = (navigator.hardwareConcurrency || 4) <= 2;
    if (gl && wide && !lowCpu) {
      const id = window.requestIdleCallback ? requestIdleCallback(() => setOk(true)) : setTimeout(() => setOk(true), 300);
      return () => (window.cancelIdleCallback ? cancelIdleCallback(id) : clearTimeout(id));
    }
  }, []);

  if (reduce || !ok) return null;
  return <EmberField />;
}
