'use client';

import React, { useState, useEffect, useRef } from 'react';
import config from '../../config.json';
import Footer from '@/components/Footer';
import Logo from "@/components/Logo";
import { Toaster, toast } from "sonner";
import { Check, Share2 } from 'lucide-react';

const parseQuestions = (rawQuestions) => {
  try {
    return JSON.parse(rawQuestions);
  } catch (e) {

    const jsonMatch = rawQuestions.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch (err) {
        console.error('Failed to parse extracted JSON:', err);
        return null;
      }
    }
  }
  return null;
};

export default function RoastPage() {
  const [roastData, setRoastData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [showButtons, setShowButtons] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [userData, setUserData] = useState(null);
  const [showRoastResults, setShowRoastResults] = useState(false);
  const [isShared, setIsShared] = useState(false);

  const [aiSummaries, setAiSummaries] = useState({
    detailedRoast: null,
    strengthAnalysis: null,
    weaknessAnalysis: null,
    loveLifeAnalysis: null,
    lifePurposeAnalysis: null
  });

  const [aiSummariesComplete, setAiSummariesComplete] = useState({
    detailedRoast: false,
    strengthAnalysis: false,
    weaknessAnalysis: false,
    loveLifeAnalysis: false,
    lifePurposeAnalysis: false
  });

  const reactionMessages = [
    "lol", "omg", "wait what", "hold up", "no way", "really?", "oh my...", 
    "yikes", "hmm", "okay then", "well well well", "oof"
  ];

  useEffect(() => {
    let intervalId = null;

    const initialFetch = async () => {
        const urlParams = new URLSearchParams(window.location.search);
        const username = urlParams.get('user');

        if (!username) {
            setError('No username provided in URL');
            setLoading(false);
            return;
        }

        const handleSummaries = (summariesData) => {
            setUserData({
                username: summariesData.username,
                avatar: summariesData.avatar,
                subreddits: summariesData.subreddits,
            });

            setAiSummaries(prevSummaries => {
                const newSummaries = { ...prevSummaries };
                let hasChanged = false;
                Object.keys(newSummaries).forEach(key => {
                    if (summariesData.aiSummaries[key] && !prevSummaries[key]) {
                        newSummaries[key] = summariesData.aiSummaries[key];
                        hasChanged = true;
                    }
                });
                return hasChanged ? newSummaries : prevSummaries;
            });

            setAiSummariesComplete(prevComplete => {
                const newComplete = { ...prevComplete };
                let hasChanged = false;
                Object.keys(newComplete).forEach(key => {
                    const isComplete = !!summariesData.aiSummaries[key];
                    if (isComplete && !prevComplete[key]) {
                        newComplete[key] = true;
                        hasChanged = true;
                    }
                });
                return hasChanged ? newComplete : prevComplete;
            });

            return Object.values(summariesData.aiSummaries).every(summary => !!summary);
        };

        try {
            const response = await fetch(`${config.url}/api/roast/${encodeURIComponent(username)}`);
            const data = await response.json();

            if (!data.success) {
                throw new Error(data.message || 'Failed to fetch roast data.');
            }

            if (data.type === 'questions') {
                const parsedQuestions = parseQuestions(data.data.questions);
                if (!parsedQuestions) throw new Error('Failed to parse roast questions.');
                
                setUserData({ username: data.data.username, avatar: data.data.avatar });
                setRoastData(parsedQuestions);
                setLoading(false);
                startChatSequence(parsedQuestions);
            } else if (data.type === 'summaries') {
                setShowRoastResults(true);
                setLoading(false);
                window.scrollTo(0, 0);

                const allComplete = handleSummaries(data.data);

                if (!allComplete) {
                    const pollStart = Date.now();
                    intervalId = setInterval(async () => {
                        if (Date.now() - pollStart > 3 * 60 * 1000) {
                            clearInterval(intervalId);
                            setShowRoastResults(false);
                            setError('Roast generation timed out. Please go back and try again.');
                            return;
                        }
                        try {
                            const pollResponse = await fetch(`${config.url}/api/roast/${encodeURIComponent(username)}`);
                            const pollData = await pollResponse.json();

                            if (pollData.success && pollData.type === 'summaries') {
                                if (handleSummaries(pollData.data)) {
                                    clearInterval(intervalId);
                                }
                            } else if (!pollData.success) {
                                clearInterval(intervalId);
                            }
                        } catch (pollErr) {
                            console.error('Polling error:', pollErr);
                            clearInterval(intervalId);
                        }
                    }, 1000);
                }
            }
        } catch (err) {
            console.error('Error fetching roast data:', err);
            setError(err.message || 'An unknown error occurred.');
            setLoading(false);
        }
    };

    initialFetch();

    return () => {
        if (intervalId) {
            clearInterval(intervalId);
        }
    };
}, []);

  useEffect(() => {
    let roastToastId = null;

    if (showRoastResults) {
        const allComplete = Object.values(aiSummariesComplete).every(status => status);
        if (!allComplete) {
            roastToastId = toast.loading('Hold on tight! Your roast is being generated, this should take 5-10 seconds.', {
                duration: Infinity 
            });
        } else {
            toast.dismiss();
        }
    }

    return () => {
        if (roastToastId) {
            toast.dismiss(roastToastId);
        }
    };
  }, [showRoastResults, aiSummariesComplete]);

  useEffect(() => {
    const scrollToBottom = () => {
      if (window.innerWidth >= 640) {
        window.scrollTo({
          top: document.documentElement.scrollHeight,
          behavior: 'smooth'
        });
      }
    };
    
    if (chatMessages.length > 0) {
      scrollToBottom();
    }
  }, [chatMessages]);

  useEffect(() => {
    if (showRoastResults) {
      window.scrollTo(0, 0);
    }
  }, [showRoastResults]);

  const typeMessage = (message, isUser = false) => {
    return new Promise((resolve) => {
      const messageId = Date.now() + Math.random();

      setChatMessages(prev => [...prev, { 
        id: messageId, 
        text: '', 
        isUser, 
        isTyping: !isUser 
      }]);
      
      if (isUser) {
        setChatMessages(prev => 
          prev.map(msg => 
            msg.id === messageId ? { ...msg, text: message, isTyping: false } : msg
          )
        );
        resolve();
      } else {
        setIsTyping(true);
        let currentText = '';
        let charIndex = 0;
        
        const typeChar = () => {
          if (charIndex < message.length) {
            currentText += message[charIndex];
            setChatMessages(prev => 
              prev.map(msg => 
                msg.id === messageId ? { ...msg, text: currentText } : msg
              )
            );
            charIndex++;

            const delay = Math.random() * 20 + 20;
            setTimeout(typeChar, delay);
          } else {
            setChatMessages(prev => 
              prev.map(msg => 
                msg.id === messageId ? { ...msg, isTyping: false } : msg
              )
            );
            setIsTyping(false);
            resolve();
          }
        };

        setTimeout(typeChar, 300);
      }
    });
  };

  const startChatSequence = async (questionsData) => {
    await typeMessage("First analyzing your Reddit footprint...", false);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    await typeMessage("I found some interesting stuff", false);
    await new Promise(resolve => setTimeout(resolve, 800));
    
    await typeMessage(reactionMessages[Math.floor(Math.random() * reactionMessages.length)], false);
    await new Promise(resolve => setTimeout(resolve, 600));
    
    await typeMessage(reactionMessages[Math.floor(Math.random() * reactionMessages.length)], false);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (questionsData && questionsData.length > 0) {
      await typeMessage(questionsData[0].question, false);
      setShowButtons(true);
    }
  };

  const handleAnswer = async (answer) => {
    setShowButtons(false);

    await typeMessage(answer, true);
    await new Promise(resolve => setTimeout(resolve, 500));

    const currentQ = roastData[currentQuestion];
    const response = answer === 'Yes' ? currentQ.yes_response : currentQ.no_response;

    await typeMessage(response, false);
    await new Promise(resolve => setTimeout(resolve, 800));

    const reaction = reactionMessages[Math.floor(Math.random() * reactionMessages.length)];
    await typeMessage(reaction, false);
    
    const newAnswers = [...answers, answer];
    setAnswers(newAnswers);

    if (currentQuestion < roastData.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      await new Promise(resolve => setTimeout(resolve, 1000));
      await typeMessage(roastData[currentQuestion + 1].question, false);
      setShowButtons(true);
    } else {
      setIsComplete(true);
      const urlParams = new URLSearchParams(window.location.search);
      const username = urlParams.get('user');
      try {
        await fetch(`${config.url}/api/roast/${encodeURIComponent(username)}/seen`, { method: 'POST' });
      } catch (err) {
        console.error("Failed to mark questions as seen:", err);
      }
      
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setIsShared(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setIsShared(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
      toast.error("Failed to copy link");
    }
  };

  const RoastCard = ({ title, label, content, isLoading, className = "", large = false }) => (
    <div className={`surface p-6 sm:p-8 ${className}`}>
      <p className="eyebrow mb-4">{label}</p>
      <h3 className="text-xl font-medium tracking-[-0.02em] text-ink mb-3">{title}</h3>
      {isLoading ? (
        <div className="space-y-3" aria-busy="true">
          <div className="skeleton h-4 rounded"></div>
          <div className="skeleton h-4 rounded w-5/6"></div>
          <div className="skeleton h-4 rounded w-4/6"></div>
        </div>
      ) : (
        <p className={`text-ink-2 leading-relaxed ${large ? "text-[17px] sm:text-lg text-ink" : "text-[15px]"}`}>{content}</p>
      )}
    </div>
  );

  const TopBar = ({ children }) => (
    <header className="border-b border-line/70 bg-white/80 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-5xl mx-auto h-14 px-5 sm:px-8 flex items-center justify-between">
        <a href="/" className="flex items-center gap-2.5">
          <Logo size={24} />
          <span className="text-[15px] font-medium tracking-[-0.02em] text-ink">Flamethread</span>
        </a>
        {children}
      </div>
    </header>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-6 w-6 border-2 border-line border-t-ink mx-auto mb-4"></div>
          <p className="font-mono text-xs text-ink-3">Loading…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-5">
        <div className="text-center max-w-md">
          <p className="eyebrow mb-3">Error.</p>
          <h1 className="text-3xl font-medium tracking-[-0.035em] text-ink mb-3">Something went wrong</h1>
          <p className="text-ink-2 mb-8">{error}</p>
          <button
            onClick={() => window.location.href = '/'}
            className="h-10 px-5 rounded-lg bg-ink text-white text-sm font-medium hover:bg-black transition-colors cursor-pointer"
          >
            Back to home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-white overflow-hidden">
      <Toaster theme="light" position="bottom-right" />

      {!showRoastResults && (
        <div className="relative min-h-screen flex flex-col">
          <TopBar>
            <div className="flex items-center gap-2 font-mono text-xs text-ink-3">
              {userData?.avatar && <img src={userData.avatar} alt="" className="w-5 h-5 rounded-full object-cover" />}
              {userData?.username ? `u/${userData.username}` : ""}
            </div>
          </TopBar>

          <div className="flex-1 px-5 py-10">
            <div className="max-w-xl mx-auto">
              <div className="space-y-3">
                {chatMessages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className="flex flex-col">
                      <div
                        className={`max-w-sm px-4 py-2.5 text-[15px] leading-relaxed ${
                          message.isUser
                            ? 'bg-ink text-white rounded-2xl rounded-br-md ml-auto'
                            : 'bg-white border border-line text-ink rounded-2xl rounded-bl-md'
                        }`}
                      >
                        {message.text}
                        {message.isTyping && (
                          <span className="caret inline-block w-[2px] h-4 bg-ink-3 ml-0.5 align-middle"></span>
                        )}
                      </div>

                      {showButtons && !message.isUser && chatMessages.indexOf(message) === chatMessages.length - 1 && (
                        <div className="flex justify-end mt-3 gap-2">
                          <button
                            onClick={() => handleAnswer('Yes')}
                            className="h-9 px-5 rounded-lg bg-ink text-white text-sm font-medium hover:bg-black active:scale-[0.97] cursor-pointer transition-all"
                          >
                            Yes
                          </button>
                          <button
                            onClick={() => handleAnswer('No')}
                            className="h-9 px-5 rounded-lg border border-line bg-white text-ink text-sm font-medium hover:bg-wash active:scale-[0.97] cursor-pointer transition-all"
                          >
                            No
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {isComplete && (
                <div className="text-center mt-12 mb-10">
                  <div className="font-mono text-xs text-ink-3">
                    That's all. Preparing your roast…
                  </div>
                </div>
              )}

              <div className="h-32 sm:h-24" aria-hidden="true"></div>
            </div>
          </div>
        </div>
      )}

      {showRoastResults && (
        <div className="min-h-screen flex flex-col">
          <TopBar>
            <div className="flex items-center gap-2">
              <button
                onClick={() => window.location.href = '/'}
                className="h-8 px-3 rounded-lg border border-line text-sm text-ink-2 hover:text-ink hover:bg-wash transition-colors cursor-pointer"
              >
                ← Home
              </button>
              <button
                onClick={handleShare}
                className="h-8 px-3 rounded-lg bg-ink text-white text-sm font-medium hover:bg-black transition-colors cursor-pointer flex items-center gap-1.5"
              >
                {isShared ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                {isShared ? 'Copied' : 'Share'}
              </button>
            </div>
          </TopBar>

          <main className="flex-1 max-w-5xl w-full mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-20">
            <p className="eyebrow mb-4">Your roast.</p>
            <h1 className="text-4xl sm:text-6xl font-medium tracking-[-0.04em] leading-[1.03] text-ink max-w-2xl">
              Here's what we found lurking in your history.
            </h1>

            <div className="surface mt-10 mb-4 p-5 sm:p-6 flex flex-col sm:flex-row items-center sm:items-start gap-5">
              <div className="w-16 h-16 rounded-full bg-wash border border-line overflow-hidden shrink-0">
                {userData?.avatar ? (
                  <img src={userData.avatar} alt="User avatar" className="w-full h-full object-cover" />
                ) : (
                  <div className="skeleton w-full h-full"></div>
                )}
              </div>

              <div className="text-center sm:text-left flex-1 min-w-0">
                <h2 className="text-xl sm:text-2xl font-medium tracking-[-0.025em] text-ink">
                  {userData?.username ? `u/${userData.username}` : (
                    <span className="skeleton block h-7 rounded w-40 mx-auto sm:mx-0"></span>
                  )}
                </h2>

                <div className="flex flex-wrap justify-center sm:justify-start gap-1.5 mt-3">
                  {userData?.subreddits ? userData.subreddits.map((sub, index) => (
                    <button
                      key={index}
                      onClick={() => window.open(`https://www.reddit.com/r/${sub.name}`, '_blank', 'noopener,noreferrer')}
                      className="px-2 py-1 rounded-md border border-line bg-wash hover:bg-white hover:border-ink/25 transition-colors font-mono text-[11px] text-ink-2 cursor-pointer"
                    >
                      r/{sub.name} <span className="text-ink-3">{sub.percentage}%</span>
                    </button>
                  )) : (
                    Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="skeleton h-6 rounded-md w-20"></div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="mb-4">
              <RoastCard
                label="01 · The roast"
                title="Roast"
                content={aiSummaries.detailedRoast}
                isLoading={!aiSummariesComplete.detailedRoast}
                large
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <RoastCard
                label="02"
                title="Strengths"
                content={aiSummaries.strengthAnalysis}
                isLoading={!aiSummariesComplete.strengthAnalysis}
              />
              <RoastCard
                label="03"
                title="Weaknesses"
                content={aiSummaries.weaknessAnalysis}
                isLoading={!aiSummariesComplete.weaknessAnalysis}
              />
              <RoastCard
                label="04"
                title="Love life"
                content={aiSummaries.loveLifeAnalysis}
                isLoading={!aiSummariesComplete.loveLifeAnalysis}
              />
              <RoastCard
                label="05"
                title="Life purpose"
                content={aiSummaries.lifePurposeAnalysis}
                isLoading={!aiSummariesComplete.lifePurposeAnalysis}
              />
            </div>

            <div className="mt-12 rounded-2xl bg-ink text-white px-6 py-10 sm:px-10 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="text-center sm:text-left">
                <h3 className="text-2xl font-medium tracking-[-0.03em]">Think your friends can take it?</h3>
                <p className="text-white/55 text-sm mt-1.5">Send them your roast, then roast them back.</p>
              </div>
              <button
                onClick={handleShare}
                className="h-10 px-5 rounded-lg bg-white text-ink text-sm font-medium hover:bg-white/90 active:scale-[0.98] transition-all cursor-pointer shrink-0"
              >
                {isShared ? 'Link copied' : 'Share your roast'}
              </button>
            </div>
          </main>

          <Footer />
        </div>
      )}
    </div>
  );
}
