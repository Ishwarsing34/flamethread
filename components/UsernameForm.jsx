"use client";

import React, { useState, useEffect } from 'react';
import { ConfettiButton } from "@/components/confetti-button";
import { toast } from 'sonner';
import config from '@/lib/config';

const SAMPLE_NAMES = ['touch_grass_pls', 'karma_farmer_42', 'definitely_not_a_bot', 'main_character_mike', 'sleep_is_optional', 'your_username_here'];

const emitEnergy = (level) => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ember:energy", { detail: { level } }));
  }
};

export default function UsernameForm({ onSubmitComplete }) {
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [nameIdx, setNameIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setNameIdx((n) => (n + 1) % SAMPLE_NAMES.length), 2200);
    return () => clearInterval(t);
  }, []);

  const sendToAPI = async (username) => {
    try {
      const response = await fetch(`${config.url}/api/responses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          username: username
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const errorMessage = errorData?.message || `API request failed with status ${response.status}`;

        if (response.status === 404 && errorMessage.includes('User not found')) {
          throw new Error('USER_NOT_FOUND');
        }
        
        throw new Error(errorMessage);
      }

      return await response.json();
    } catch (error) {
      console.error('API request error:', error);
      throw error;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (username.trim() && !isLoading) {
      setIsLoading(true);
      emitEnergy(2);
      
      const loadingTimeout = setTimeout(() => {
        onSubmitComplete?.();
      }, 2500);
      
      try {
        const apiResponse = await sendToAPI(username.trim());

        if (apiResponse.success) {
          setTimeout(() => {
            if (apiResponse.redirect) {
              window.location.href = `/roast?user=${encodeURIComponent(apiResponse.username)}`;
            } else {
              window.location.href = `/roast?user=${encodeURIComponent(username.trim())}`;
            }
          }, 100);

          setTimeout(() => {
            setUsername('');
            setIsLoading(false);
            window.dispatchEvent(new CustomEvent('resetHomepage'));
          }, 1000);
        } else {
          clearTimeout(loadingTimeout);
          toast.error(apiResponse.message || 'An unknown error occurred.');
          setIsLoading(false);
          window.dispatchEvent(new CustomEvent('roastError'));
        }
        
      } catch (error) {
        clearTimeout(loadingTimeout);
        console.error('Error during process:', error);

        if (error.message === 'USER_NOT_FOUND') {
          toast.error("That user doesn't exist. Even Reddit has no record of them. 🫥");
        } else {
          toast.error(error.message || 'An unknown error occurred. Please try again.');
        }
        
        setIsLoading(false);
        window.dispatchEvent(new CustomEvent('roastError'));
      }
    }
  };

  return (
    <div className="relative w-full max-w-md mx-auto">
      <form onSubmit={handleSubmit} className="relative z-10">
        <div className="flex flex-col sm:flex-row gap-2 sm:p-1 sm:bg-white sm:rounded-[10px] sm:border sm:border-line sm:shadow-[0_1px_2px_rgba(20,20,20,0.04)] transition-all duration-200 sm:focus-within:border-ink/40 sm:focus-within:ring-4 sm:focus-within:ring-ink/5">
          <label className="flex-1 flex items-center h-11 bg-white sm:bg-transparent rounded-lg border border-line sm:border-0 px-3 focus-within:border-ink/40 sm:focus-within:border-0">
            <span className="text-ink-3 font-mono text-sm select-none mr-1">u/</span>
            <input
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                emitEnergy(Math.min(0.9, 0.25 + e.target.value.length * 0.06));
              }}
              onFocus={() => emitEnergy(0.3)}
              placeholder={SAMPLE_NAMES[nameIdx]}
              disabled={isLoading}
              autoComplete="off"
              spellCheck={false}
              aria-label="Reddit username"
              className="w-full h-full bg-transparent outline-none text-[15px] text-ink placeholder:text-ink-3/70"
            />
          </label>
          <ConfettiButton
            type="submit"
            disabled={!username.trim() || isLoading}
            className="h-11 cursor-pointer px-5 rounded-lg bg-ink text-white text-sm font-medium transition-all duration-200 hover:bg-black active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-w-[132px]"
            variant="default"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white/25 border-t-white"></div>
                <span>Heating up…</span>
              </>
            ) : (
              <>Roast me <span aria-hidden>🔥</span></>
            )}
          </ConfettiButton>
        </div>
      </form>
    </div>
  );
}