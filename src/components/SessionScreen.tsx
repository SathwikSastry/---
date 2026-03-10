import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, SkipForward, Plus, Maximize, Minimize, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { SessionItem, SessionResult } from '../types';

interface SessionScreenProps {
  items: SessionItem[];
  onEnd: (result: SessionResult) => void;
}

export default function SessionScreen({ items, onEnd }: SessionScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(items[0]?.durationSeconds || 0);
  const [isPaused, setIsPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Stats tracking
  const [topicsCompleted, setTopicsCompleted] = useState(0);
  const [pointsEarned, setPointsEarned] = useState(0);
  const [totalTimeStudied, setTotalTimeStudied] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const currentItem = items[currentIndex];

  // Current time widget
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fullscreen management
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    
    // Attempt to enter fullscreen on mount
    if (containerRef.current && !document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(err => {
        console.warn('Fullscreen request failed:', err);
      });
    }

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  // Main countdown timer
  useEffect(() => {
    if (isPaused || timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          handleItemComplete();
          return 0;
        }
        return prev - 1;
      });
      
      // Track actual time studied (only during topics)
      if (currentItem.type === 'TOPIC') {
        setTotalTimeStudied(prev => prev + 1);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isPaused, timeRemaining, currentItem]);

  const handleItemComplete = () => {
    if (currentItem.type === 'TOPIC') {
      // Award points: 10 points per minute originally scheduled + 50 bonus for completion
      const minutes = Math.floor(currentItem.durationSeconds / 60);
      const points = (minutes * 10) + 50;
      
      setPointsEarned(prev => prev + points);
      setTopicsCompleted(prev => prev + 1);
      
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#4f46e5', '#10b981', '#f59e0b']
      });
    }

    if (currentIndex < items.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      setTimeRemaining(items[nextIndex].durationSeconds);
    } else {
      // End of session
      onEnd({
        topicsCompleted: currentItem.type === 'TOPIC' ? topicsCompleted + 1 : topicsCompleted,
        pointsEarned: currentItem.type === 'TOPIC' ? pointsEarned + Math.floor(currentItem.durationSeconds / 60) * 10 + 50 : pointsEarned,
        totalTimeStudied,
      });
    }
  };

  const handleFinishEarly = () => {
    handleItemComplete();
  };

  const handleAddTime = () => {
    setTimeRemaining(prev => prev + 120); // Add 2 minutes
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (!currentItem) return null;

  const isBreak = currentItem.type === 'BREAK';
  const progress = 1 - (timeRemaining / currentItem.durationSeconds);

  return (
    <div 
      ref={containerRef}
      className={`min-h-screen flex flex-col items-center justify-center relative overflow-hidden transition-colors duration-1000 ${
        isBreak ? 'bg-emerald-950 text-emerald-50' : 'bg-zinc-950 text-zinc-50'
      }`}
    >
      {/* Background Progress Ring */}
      <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
        <svg className="w-[90vmin] h-[90vmin] transform -rotate-90">
          <circle
            cx="50%"
            cy="50%"
            r="45%"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="283"
            strokeDashoffset={283 * (1 - progress)}
            className="transition-all duration-1000 ease-linear"
          />
        </svg>
      </div>

      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-4">
          <div className="bg-black/20 backdrop-blur-md px-4 py-2 rounded-full font-mono text-sm border border-white/10">
            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
          <div className="bg-black/20 backdrop-blur-md px-4 py-2 rounded-full text-sm border border-white/10 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            {pointsEarned} pts
          </div>
        </div>
        
        <button 
          onClick={toggleFullscreen}
          className="p-3 bg-black/20 backdrop-blur-md rounded-full hover:bg-black/40 transition-colors border border-white/10"
        >
          {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
        </button>
      </div>

      {/* Main Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentItem.id}
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 1.1, y: -20 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative z-10 flex flex-col items-center text-center max-w-4xl w-full px-6"
        >
          <div className="mb-8">
            <span className={`text-sm font-bold tracking-widest uppercase px-4 py-1.5 rounded-full border ${
              isBreak ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10' : 'border-indigo-500/30 text-indigo-400 bg-indigo-500/10'
            }`}>
              {isBreak ? 'Rest Break' : `Topic ${Math.floor(currentIndex / 2) + 1} of ${Math.ceil(items.length / 2)}`}
            </span>
          </div>

          <h1 className="text-6xl md:text-8xl font-bold tracking-tight mb-12 leading-tight">
            {currentItem.name}
          </h1>

          <div className="text-8xl md:text-[12rem] font-mono font-light tracking-tighter mb-16 tabular-nums">
            {formatTime(timeRemaining)}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-6">
            {!isBreak && (
              <button
                onClick={handleAddTime}
                className="flex flex-col items-center gap-2 text-zinc-400 hover:text-white transition-colors group"
              >
                <div className="w-14 h-14 rounded-full border border-white/10 flex items-center justify-center bg-white/5 group-hover:bg-white/10 group-hover:border-white/20 transition-all">
                  <Plus className="w-6 h-6" />
                </div>
                <span className="text-xs font-medium uppercase tracking-wider">+2 Min</span>
              </button>
            )}

            <button
              onClick={() => setIsPaused(!isPaused)}
              className={`w-24 h-24 rounded-full flex items-center justify-center shadow-2xl transition-all hover:scale-105 active:scale-95 ${
                isBreak ? 'bg-emerald-500 hover:bg-emerald-400 text-emerald-950' : 'bg-indigo-500 hover:bg-indigo-400 text-indigo-950'
              }`}
            >
              {isPaused ? <Play className="w-10 h-10 fill-current ml-2" /> : <Pause className="w-10 h-10 fill-current" />}
            </button>

            <button
              onClick={handleFinishEarly}
              className="flex flex-col items-center gap-2 text-zinc-400 hover:text-white transition-colors group"
            >
              <div className="w-14 h-14 rounded-full border border-white/10 flex items-center justify-center bg-white/5 group-hover:bg-white/10 group-hover:border-white/20 transition-all">
                {isBreak ? <SkipForward className="w-6 h-6" /> : <CheckCircle2 className="w-6 h-6" />}
              </div>
              <span className="text-xs font-medium uppercase tracking-wider">
                {isBreak ? 'Skip' : 'Finish'}
              </span>
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
