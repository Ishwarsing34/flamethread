"use client";

import React, { useState, useEffect } from "react";
import UsernameForm from "@/components/UsernameForm";
import Footer from "@/components/Footer";
import Background from "@/components/Background";
import { Toaster, toast } from "sonner";
import config from '@/lib/config';
import RoastCarousel from "@/components/RoastCarousel";
import FAQ from "@/components/FAQ";
import LoadingOverlay from "@/components/LoadingOverlay";
import ProductWindow from "@/components/ProductWindow";
import Logo from "@/components/Logo";
import { motion, useScroll, useMotionValueEvent, useReducedMotion } from "framer-motion";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import SplitHeadline from "@/components/motion/SplitHeadline";
import Magnetic from "@/components/motion/Magnetic";
import ScrollProgress from "@/components/motion/ScrollProgress";
import CountUp from "@/components/motion/CountUp";
import SpotlightCard from "@/components/motion/SpotlightCard";
import EmberFieldLazy from "@/components/EmberFieldLazy";
import LiveFeed from "@/components/fun/LiveFeed";
import Stickers from "@/components/fun/Stickers";

const SAMPLE_ROASTS = [
  {
    username: "u/CryptoGod_69",
    roastLevel: "Critical",
    emoji: "🥀",
    roast: "You claim to be a 'visionary investor' in r/WallStreetBets but your post history is just you asking r/povertyfinance how to make ramen last for three days. You talk about 'HODLing' like it's a war strategy, but really you just lost the seed phrase to your wallet in 2021. Your personality is 50% Elon Musk retweet and 50% desperate validation seeking.",
    tags: ['#BagHolder', '#PaperHands', '#ToTheMoon...Eventually'],
    reaction: "WTF?? This is literally harassment. I actually prefer instant noodles over ramen for the sodium content. And I didn't lose my keys, I'm just forcing a long-term hold!! 🥀",
    reactionSentiment: "Angry"
  },
  {
    username: "u/GymRat_Chad",
    roastLevel: "Steroid-Fueled",
    emoji: "💪",
    roast: "Your entire personality is built around lifting heavy circles to quiet the voices in your head. You post 'form checks' solely to fish for compliments on your vascularity. You're one missed meal prep away from a complete existential breakdown. We get it, you lift. But maybe lift a book occasionally?",
    tags: ['#NeverLegDay', '#ProteinFarts', '#GymCrushDreams'],
    reaction: "Bro... why you gotta come at me like that? I read... I read the nutrition labels. That counts right? 🥺",
    reactionSentiment: "Sad"
  },
   {
    username: "u/TravelBabe_99",
    roastLevel: "Wanderlust-Cringe",
    emoji: "✈️",
    roast: "You call yourself a 'digital nomad' but you've been in the same Bali hostel for 6 months living off your parents' allowance. Your 'authentic travel experiences' are just queued Instagram posts of açai bowls. You think you're finding yourself, but you're just finding new backgrounds for selfies.",
    tags: ['#Blessed', '#RemoteWork', '#VanLifeDreams'],
    reaction: "Omg stop. I am literally shaking. My journey is valid!! And for the record, it's a co-living space, not a hostel. 💅",
    reactionSentiment: "Defensive"
  },
  {
    username: "u/IncelTears_Warrior",
    roastLevel: "Touch Grass",
    emoji: "⚔️",
    roast: "You spend 18 hours a day arguing about gender politics on Reddit while your own love life is a 404 error. You have strong opinions on relationships for someone whose only intimate contact is with a mechanical keyboard. Your 'Logic and Reason' is just a mask for being terrified of eye contact.",
    tags: ['#WhiteKnight', '#ForeverAlone', '#DebateMeBro'],
    reaction: "Actually, statistically speaking, my points are valid. I don't need ad hominem attacks to prove my intellectual superiority. *pushes up glasses* 🤓",
    reactionSentiment: "Nerdy"
  },
  {
      username: "u/Relationship_Guru_247",
      roastLevel: "Single Pringle",
      emoji: "💔",
      roast: "You write 5000-word essays on r/relationship_advice analyzing 'red flags' in strangers' marriages, yet your own longest relationship was with a sourdough starter during lockdown. You treat human connection like a math problem where the answer is always 'Break Up' and 'Hit the Gym'.",
      tags: ['#DivorceLawyerWannabe', '#ProjectingHard', '#RedFlagCollector'],
      reaction: "Excuse me? Seeing red flags is a survival skill. And my sourdough, yeast-fer-sutherland, was a very fulfilling partner. 🥖",
      reactionSentiment: "Defensive"
  }
];

function PageContent() {
  const [isSliding, setIsSliding] = useState(false);
  const [showLoadingPage, setShowLoadingPage] = useState(false);
  const [shouldRedirect, setShouldRedirect] = useState(false);
  const [hasApiError, setHasApiError] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 24));

  useEffect(() => {
    const handleRoastComplete = () => {
      setShouldRedirect(true);
    };

    const handleRoastError = () => {
      setHasApiError(true);

      setShowLoadingPage(false);
      setIsSliding(false);
    };

    const handleResetHomepage = () => {
      setIsSliding(false);
      setShowLoadingPage(false);
      setShouldRedirect(false);
      setHasApiError(false);
    };

    const urlParams = new URLSearchParams(window.location.search);
    const regenerateUsername = urlParams.get('regenerate');
    
    if (regenerateUsername) {
      window.history.replaceState({}, document.title, '/');
      
      handleFormSubmit();

      setTimeout(async () => {
        try {
          const response = await fetch(`${config.url}/api/responses`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
              username: regenerateUsername
            }),
          });

          if (!response.ok) {
            throw new Error(`API request failed with status ${response.status}`);
          }

          const apiResponse = await response.json();
          
          if (apiResponse.success) {
            setTimeout(() => {
              if (apiResponse.redirect) {
                window.location.href = `/roast?user=${encodeURIComponent(apiResponse.username)}`;
              } else {
                window.location.href = `/roast?user=${encodeURIComponent(regenerateUsername)}`;
              }
            }, 100);
          } else {
            throw new Error(apiResponse.message || 'Failed to regenerate roast');
          }
        } catch (error) {
          console.error('Error during regenerate:', error);
          handleRoastError();
        }
      }, 1000);
    }

    window.addEventListener('roastComplete', handleRoastComplete);
    window.addEventListener('roastError', handleRoastError);
    window.addEventListener('resetHomepage', handleResetHomepage);

    return () => {
      window.removeEventListener('roastComplete', handleRoastComplete);
      window.removeEventListener('roastError', handleRoastError);
      window.removeEventListener('resetHomepage', handleResetHomepage);
    };
  }, []);

  const handleFormSubmit = () => {
    setIsSliding(true);
    setTimeout(() => {
      setShowLoadingPage(true);
    }, 800);
  };

  useEffect(() => {
    if (hasApiError) {
      setTimeout(() => {
        setShowLoadingPage(false);
        setIsSliding(false);
        setHasApiError(false);
        setShouldRedirect(false);
      }, 4000);
    }
  }, [hasApiError]);



  const focusForm = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => {
      document.querySelector('input[aria-label="Reddit username"]')?.focus({ preventScroll: true });
    }, 400);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-white">
      <Toaster theme="light" position="bottom-right" />
      {!showLoadingPage && <ScrollProgress />}

      {!showLoadingPage && (
        <header className={`fixed top-0 inset-x-0 z-50 border-b backdrop-blur-md transition-all duration-300 ${scrolled ? "border-line bg-white/85" : "border-transparent bg-white/0"}`}>
          <div className={`max-w-6xl mx-auto px-5 sm:px-8 flex items-center justify-between transition-all duration-300 ${scrolled ? "h-12" : "h-16"}`}>
            <a href="#top" className="flex items-center gap-2.5">
              <Logo size={24} />
              <span className="text-[15px] font-medium tracking-[-0.02em] text-ink">Flamethread</span>
            </a>
            <nav className="hidden md:flex items-center gap-7 text-sm text-ink-2">
              <a href="#how" className="hover:text-ink transition-colors">How it works</a>
              <a href="#features" className="hover:text-ink transition-colors">What you get</a>
              <a href="#examples" className="hover:text-ink transition-colors">Examples</a>
              <a href="#faq" className="hover:text-ink transition-colors">FAQ</a>
            </nav>
            <Magnetic strength={0.2}>
              <button
                onClick={focusForm}
                className="h-8 px-3.5 rounded-lg bg-ink text-white text-sm font-medium hover:bg-black transition-colors cursor-pointer"
              >
                Get roasted
              </button>
            </Magnetic>
          </div>
        </header>
      )}

      <div
        id="top"
        className={`relative min-h-screen flex flex-col transition-transform duration-500 ease-in-out ${
          isSliding ? "-translate-x-full" : "translate-x-0"
        }`}
      >
        <Background />

        {/* ───────── Hero ───────── */}
        <section className="relative px-5 sm:px-8 pt-32 sm:pt-40 text-center">
          <div className="absolute inset-x-0 top-0 h-[760px] overflow-hidden -z-[1] opacity-40 md:opacity-60 min-[1100px]:opacity-90 [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]">
            <EmberFieldLazy />
          </div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-line bg-white text-xs text-ink-2 mb-8 shadow-[0_1px_2px_rgba(20,20,20,0.04)]">
            <span className="px-1.5 py-0.5 rounded-full bg-ink text-white text-[10px] font-medium">New</span>
            Flamethread v2.0 · now 40% meaner
          </motion.div>

          <SplitHeadline
            className="max-w-3xl mx-auto text-[44px] sm:text-6xl lg:text-[76px] font-medium tracking-[-0.045em] leading-[1.02] text-ink"
            lines={["Your Reddit history,", "finally judged."]}
          />

          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.55, ease: [0.22, 1, 0.36, 1] }} className="mt-6 max-w-xl mx-auto text-base sm:text-lg text-ink-2 leading-relaxed">
            Drop a username. Our AI reads every public comment, judges you in silence, then says it out loud. The roast your friends were too polite to deliver.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.7, ease: [0.22, 1, 0.36, 1] }} className="mt-9">
            <UsernameForm onSubmitComplete={handleFormSubmit} />
            <LiveFeed />
            <p className="mt-3 font-mono text-xs text-ink-3">Free · No sign-up · Therapy not included</p>
          </motion.div>

          <div className="relative mt-16 sm:mt-20 max-w-5xl mx-auto">
            <ProductWindow />
            <Stickers />
          </div>
        </section>

        {/* ───────── Subreddit marquee ───────── */}
        <section className="py-16 sm:py-20 overflow-hidden">
          <p className="text-center eyebrow mb-8">Roasting regulars of</p>
          <div className="relative [mask-image:linear-gradient(90deg,transparent,#000_15%,#000_85%,transparent)]">
            <div className="flex w-max animate-marquee gap-12 text-ink-3">
              {[0, 1].map((dup) => (
                <div key={dup} className="flex gap-12 shrink-0" aria-hidden={dup === 1}>
                  {["r/WallStreetBets", "r/AskReddit", "r/relationship_advice", "r/bodybuilding", "r/digitalnomad", "r/CryptoCurrency", "r/AmITheAsshole", "r/povertyfinance", "r/gaming", "r/unpopularopinion"].map((s) => (
                    <span key={s + dup} className="font-mono text-sm sm:text-base whitespace-nowrap">{s}</span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ───────── Problem ───────── */}
        <section className="max-w-6xl w-full mx-auto px-5 sm:px-8 py-20 sm:py-28">
          <Reveal><p className="eyebrow mb-4">The Problem.</p></Reveal>
          <Reveal as="h2" delay={0.05} className="max-w-3xl text-4xl sm:text-5xl font-medium tracking-[-0.035em] leading-[1.05] text-ink">
            Everyone has an opinion of you. Nobody has said it out loud. We will.
          </Reveal>

          <Stagger className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-4">
            <StaggerItem>
              <SpotlightCard className="p-8 sm:p-10 h-full">
                <h3 className="text-xl font-medium tracking-[-0.02em] text-ink mb-3">The polite feedback loop</h3>
                <p className="text-ink-2 leading-relaxed">
                  Friends say “you do you”. Family says “that’s nice, dear”. Meanwhile your comment history quietly tells a very different story, and it has been public the whole time.
                </p>
              </SpotlightCard>
            </StaggerItem>
            <StaggerItem>
              <SpotlightCard className="p-8 sm:p-10 h-full">
                <h3 className="text-xl font-medium tracking-[-0.02em] text-ink mb-3">The self-awareness gap</h3>
                <p className="text-ink-2 leading-relaxed">
                  You wrote 5,000 words about a stranger’s marriage at 2am. You’ve forgotten. We haven’t. Flamethread reads it all and tells you what it says about you.
                </p>
              </SpotlightCard>
            </StaggerItem>
          </Stagger>

          <Stagger className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4" gap={0.12}>
            {[
              { v: 79032, l: "embarrassing signals analysed" },
              { v: 5, l: "ways to feel personally attacked" },
              { v: 30, l: "seconds until you question everything" },
            ].map((m) => (
              <StaggerItem key={m.l}>
                <div className="px-2 py-6 border-t border-line">
                  <div className="text-4xl sm:text-5xl font-medium tracking-[-0.04em] text-ink tabular-nums">
                    <CountUp to={m.v} />
                  </div>
                  <p className="mt-2 font-mono text-xs text-ink-3">{m.l}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </section>

        {/* ───────── How it works ───────── */}
        <section id="how" className="max-w-6xl w-full mx-auto px-5 sm:px-8 pb-20 sm:pb-28">
          <Reveal><p className="eyebrow mb-4">How it works.</p></Reveal>
          <Reveal as="h2" delay={0.05} className="max-w-3xl text-4xl sm:text-5xl font-medium tracking-[-0.035em] leading-[1.05] text-ink">
            Three steps from username to emotional damage.
          </Reveal>

          <Stagger className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4" gap={0.14}>
            {[
              { n: "01", title: "We read your public history", desc: "Every comment, every post, every embarrassing question. Public data only, pulled in seconds." },
              { n: "02", title: "The AI builds your profile", desc: "Grammar, politics, favourite subreddits, and your suspicious need for karma, all mapped into a personality." },
              { n: "03", title: "You answer, then get roasted", desc: "A short chat of yes/no questions, then a full roast tailored to the insecurities it found." },
            ].map((step) => (
              <StaggerItem key={step.n} className="h-full">
                <SpotlightCard className="p-8 min-h-[260px] h-full hover:border-ink/25 transition-colors">
                  <span className="font-mono text-sm text-ink-3">{step.n}</span>
                  <h3 className="mt-auto text-xl font-medium tracking-[-0.02em] leading-snug text-ink">{step.title}</h3>
                  <p className="mt-3 text-ink-2 leading-relaxed text-[15px]">{step.desc}</p>
                </SpotlightCard>
              </StaggerItem>
            ))}
          </Stagger>
        </section>

        {/* ───────── What you get ───────── */}
        <section id="features" className="max-w-6xl w-full mx-auto px-5 sm:px-8 pb-20 sm:pb-28">
          <Reveal><p className="eyebrow mb-4">What you get.</p></Reveal>
          <Reveal as="h2" delay={0.05} className="max-w-3xl text-4xl sm:text-5xl font-medium tracking-[-0.035em] leading-[1.05] text-ink">
            A full personality autopsy, in five sections.
          </Reveal>

          <Stagger className="mt-12 grid grid-cols-1 md:grid-cols-6 gap-4" gap={0.1}>
            <StaggerItem className="md:col-span-4">
              <SpotlightCard className="p-8 min-h-[260px] h-full justify-between">
                <div>
                  <p className="eyebrow mb-3">01 · The roast</p>
                  <h3 className="text-2xl font-medium tracking-[-0.025em] text-ink">The ultimate roast</h3>
                  <p className="mt-2 text-ink-2 max-w-md leading-relaxed">A savage breakdown of your Reddit persona. No survivors, no apologies.</p>
                </div>
                <div className="mt-8 rounded-lg border border-line bg-wash p-4 font-mono text-[13px] text-ink-2 leading-relaxed">
                  <span className="text-ink-3">$ roast --user</span> you<br />
                  <span className="text-flame">→</span> “Your personality is 50% retweet, 50% validation seeking.”
                  <span className="caret inline-block w-1.5 h-3.5 bg-ink ml-1 align-middle" />
                </div>
              </SpotlightCard>
            </StaggerItem>

            <StaggerItem className="md:col-span-2">
              <SpotlightCard className="p-8 min-h-[260px] h-full justify-between">
                <div>
                  <p className="eyebrow mb-3">02</p>
                  <h3 className="text-xl font-medium tracking-[-0.02em] text-ink">Hidden strengths</h3>
                  <p className="mt-2 text-ink-2 leading-relaxed text-[15px]">We admit when you’re not hopeless. Rare, but it happens.</p>
                </div>
                <div className="mt-6 space-y-2">
                  {[78, 54, 91].map((w, i) => (
                    <div key={i} className="h-1.5 rounded-full bg-line-2 overflow-hidden">
                      <motion.div
                        className="h-full bg-ink rounded-full origin-left"
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: w / 100 }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.1, delay: 0.3 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                        style={{ width: "100%" }}
                      />
                    </div>
                  ))}
                </div>
              </SpotlightCard>
            </StaggerItem>

            {[
              { n: "03", t: "Weaknesses exposed", d: "Every flaw and cringe moment, laid bare." },
              { n: "04", t: "Love life analysis", d: "Spoiler: your history explains why you’re still single." },
              { n: "05", t: "Life purpose", d: "An unsolicited verdict on what you’re actually here for." },
            ].map((c) => (
              <StaggerItem key={c.n} className="md:col-span-2">
                <SpotlightCard className="p-8 min-h-[220px] h-full">
                  <p className="eyebrow mb-3">{c.n}</p>
                  <h3 className="text-xl font-medium tracking-[-0.02em] text-ink">{c.t}</h3>
                  <p className="mt-2 text-ink-2 leading-relaxed text-[15px]">{c.d}</p>
                </SpotlightCard>
              </StaggerItem>
            ))}
          </Stagger>
        </section>

        {/* ───────── Examples ───────── */}
        <section id="examples" className="max-w-6xl w-full mx-auto px-5 sm:px-8 pb-12">
          <Reveal><p className="eyebrow mb-4">Hall of shame.</p></Reveal>
          <Reveal as="h2" delay={0.05} className="max-w-3xl text-4xl sm:text-5xl font-medium tracking-[-0.035em] leading-[1.05] text-ink mb-12">
            Witness the casualties of truth.
          </Reveal>
          <Reveal><RoastCarousel roasts={SAMPLE_ROASTS} /></Reveal>
        </section>

        <FAQ />

        {/* ───────── Final CTA ───────── */}
        <section className="max-w-6xl w-full mx-auto px-5 sm:px-8 pb-24">
          <Reveal className="rounded-2xl bg-ink text-white px-6 sm:px-14 py-16 sm:py-24 text-center relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_50%_60%_at_50%_0%,rgba(255,75,31,0.28),transparent_70%)]" />
            <h2 className="relative max-w-2xl mx-auto text-4xl sm:text-6xl font-medium tracking-[-0.04em] leading-[1.04]">
              Be brave. Get roasted. Tell no one.
            </h2>
            <p className="relative mt-5 text-white/60 max-w-md mx-auto">Thirty seconds. Zero dollars. Some pride damage.</p>
            <div className="relative mt-9 flex justify-center">
              <Magnetic>
                <button
                  onClick={focusForm}
                  className="h-11 px-6 rounded-lg bg-white text-ink text-sm font-medium hover:bg-white/90 active:scale-[0.98] transition-all cursor-pointer"
                >
                  Get roasted <span aria-hidden>→</span>
                </button>
              </Magnetic>
            </div>
          </Reveal>
        </section>

        <Footer />
      </div>

      <LoadingOverlay
        show={showLoadingPage}
        hasApiError={hasApiError}
        shouldRedirect={shouldRedirect}
      />
    </div>
  );
}

export default function Page() {
  return (
    <PageContent />
  );
}
