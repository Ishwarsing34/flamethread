"use client";

import React, { useState, useEffect } from 'react';
import Logo from "@/components/Logo";

export default function Footer() {
  const [year, setYear] = useState('');

  useEffect(() => {
    setYear(String(new Date().getFullYear()));
  }, []);

  return (
    <footer className="w-full border-t border-line mt-auto">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Logo size={20} />
          <span className="text-sm text-ink-2">
            Flamethread <span className="text-ink-3">· {year}</span>
          </span>
        </div>

        <p className="text-sm text-ink-3">
          A project by{' '}
          <span className="text-ink">Ishwar Singh</span>
        </p>

        <p className="font-mono text-xs text-ink-3">Made with spite. Not affiliated with Reddit.</p>
      </div>
    </footer>
  );
}
