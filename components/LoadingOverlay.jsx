"use client";

import React, { useState, useEffect } from "react";
import Background from "@/components/Background";

export default function LoadingOverlay({ show, onComplete, hasApiError, shouldRedirect }) {
  const [loadingStep, setLoadingStep] = useState(0);
  const [trainingCount, setTrainingCount] = useState(0);
  const [finalizationProgress, setFinalizationProgress] = useState(0);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isTrainingComplete, setIsTrainingComplete] = useState(false);
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    if (show) {
      startLoadingSequence();
    } else {
        setLoadingStep(0);
        setTrainingCount(0);
        setFinalizationProgress(0);
        setIsInitialized(false);
        setIsTrainingComplete(false);
        setIsStuck(false);
    }
  }, [show]);

  const startLoadingSequence = () => {
    setTimeout(() => {
      setIsInitialized(true);
      setLoadingStep(1);
      startTraining();
    }, 2300);
  };

  const startTraining = () => {
    const targetCount = 79032;
    const duration = 12000;
    const startTime = Date.now();

    const updateCount = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      const currentCount = Math.floor(targetCount * progress);
      
      setTrainingCount(currentCount);
      
      if (progress < 1) {
        requestAnimationFrame(updateCount); 
      } else {
        setTrainingCount(targetCount);
        setIsTrainingComplete(true);
        setTimeout(() => {
          setLoadingStep(2);
          startFinalization();
        }, 1300);
      }
    };
    
    requestAnimationFrame(updateCount);
  };

  const startFinalization = () => {
    const duration = 15600; // 30% slower
    const startTime = Date.now();
    let isFinishing = false;
    let finishStartTime = 0;
    
    const isResponseReceived = () => {
      return localStorage.getItem('roastData') !== null || shouldRedirect;
    };
    
    const updateProgress = () => {

      const responseReceived = isResponseReceived();

      if (responseReceived && !isFinishing) {
        isFinishing = true;
        finishStartTime = Date.now();
        setIsStuck(false);
      }
      
      let progress;
      
      if (isFinishing) {
        const finishElapsed = Date.now() - finishStartTime;
        const finishDuration = 1040;

        const t = Math.min(finishElapsed / finishDuration, 1);
        const easeOutQuad = t * (2 - t);

         progress = 0.9 + (0.1 * easeOutQuad);
      } else {
        const elapsed = Date.now() - startTime;
        progress = Math.min(elapsed / duration, 1);

        if (progress >= 0.9) {
          progress = 0.9;
          if (!isStuck) {

          }
        }
      }

      setFinalizationProgress(Math.floor(progress * 100));
      if (progress >= 0.9 && !isFinishing) setIsStuck(true);
      
      if (progress < 1) {
         requestAnimationFrame(updateProgress);
      } else {
          // Complete
          if (onComplete) onComplete();
      }
    };
    
    requestAnimationFrame(updateProgress);
  };

  useEffect(() => {
    if (shouldRedirect && finalizationProgress >= 100) {
       // Parent handles redirect usually, or we do it here.
       // The original code had:
       /*
       useEffect(() => {
            if (shouldRedirect && finalizationProgress >= 100) {
            setTimeout(() => {
                window.location.href = '/roast';
            }, 1000);
            }
        }, [shouldRedirect, finalizationProgress]);
       */
       setTimeout(() => {
         window.location.href = '/roast';
       }, 1000);
    }
  }, [shouldRedirect, finalizationProgress]);


  const steps = [
    {
      key: "extract",
      title: "Stalking your profile (legally)",
      detail: "Reading your public comments…",
      state: isInitialized ? "done" : "active",
    },
    {
      key: "pattern",
      title: "Diagnosing your personality",
      detail: `${trainingCount.toLocaleString()} red flags found`,
      state: isTrainingComplete ? "done" : loadingStep >= 1 ? "active" : "waiting",
    },
    {
      key: "roast",
      title: "Sharpening the burns",
      detail: finalizationProgress >= 100 ? "Ready" : loadingStep >= 2 ? `${finalizationProgress}%` : "Queued",
      state: finalizationProgress >= 100 ? "done" : loadingStep >= 2 ? "active" : "waiting",
    },
  ];

  return (
    <div
      className={`fixed inset-0 bg-white flex items-center justify-center transition-transform duration-700 ease-in-out ${
        show ? "translate-x-0" : "translate-x-full"
      } overflow-hidden z-[100]`}
    >
      <Background reduced={true} />
      <div className="unselectable w-full max-w-md px-5">
        <p className="eyebrow mb-3">Working on it.</p>
        <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.035em] leading-[1.05] text-ink mb-8">
          Preheating the oven
        </h2>

        <div className="surface shadow-window divide-y divide-line overflow-hidden">
          {steps.map((s) => (
            <div key={s.key} className={`px-5 py-4 transition-opacity duration-500 ${s.state === "waiting" ? "opacity-45" : "opacity-100"}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span
                    className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                      s.state === "done" ? "bg-ink border-ink" : s.state === "active" ? "border-ink" : "border-[#d4d4d4]"
                    }`}
                  >
                    {s.state === "done" && (
                      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7" /></svg>
                    )}
                    {s.state === "active" && <span className="w-1.5 h-1.5 rounded-full bg-ink animate-pulse" />}
                  </span>
                  <span className="text-sm font-medium text-ink">{s.title}</span>
                </div>
                <span className="font-mono text-xs text-ink-3">{s.detail}</span>
              </div>

              {s.key === "pattern" && loadingStep === 1 && (
                <div className="pl-7 mt-3">
                  <PatternVisualizer count={trainingCount} total={79032} />
                </div>
              )}

              {s.key === "roast" && loadingStep >= 2 && (
                <div className="pl-7 mt-3">
                  <div className="h-1 w-full bg-line-2 rounded-full overflow-hidden">
                    <div className="h-full bg-ink transition-all duration-200 ease-out relative overflow-hidden" style={{ width: `${finalizationProgress}%` }}>
                      <div className="absolute inset-0 bg-white/30 animate-[shimmer_1s_infinite]" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <p className="mt-5 font-mono text-xs text-ink-3">
          {isStuck ? "Almost there. The AI is being dramatic." : "About 30 seconds. Use this time to reflect on your choices."}
        </p>
      </div>
    </div>
  );
}

// Memoized Visualizer to avoid unnecessary DOM thrashing if props strictly equal (not likely here as count changes)
// But isolating it is good practice
const PatternVisualizer = React.memo(({ count, total }) => {
    return (
        <div className="flex space-x-0.5 h-4 items-end">
            {[...Array(40)].map((_, i) => (
            <div
                key={i}
                className={`w-1.5 rounded-sm transition-all duration-100 ${
                i < (count / total) * 40
                    ? "bg-ink"
                    : "bg-line"
                }`}
                style={{
                height: '60%',
                opacity: i < (count / total) * 40 ? 1 : 0.3
                }}
            />
            ))}
        </div>
    );
});
