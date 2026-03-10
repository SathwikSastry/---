import React from 'react';
import { motion } from 'motion/react';
import { Trophy, Target, Clock, RotateCcw, Award } from 'lucide-react';
import { SessionResult, UserStats } from '../types';

interface SummaryScreenProps {
  result: SessionResult;
  userStats: UserStats;
  onRestart: () => void;
}

export default function SummaryScreen({ result, userStats, onRestart }: SummaryScreenProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-6"
    >
      <div className="max-w-2xl w-full bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 md:p-12 text-center relative overflow-hidden">
        
        {/* Decorative background elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1/2 bg-indigo-500/10 blur-[100px] rounded-full pointer-events-none" />
        
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", bounce: 0.5, delay: 0.2 }}
          className="w-24 h-24 bg-indigo-500/20 rounded-full flex items-center justify-center mx-auto mb-8 border border-indigo-500/30"
        >
          <Award className="w-12 h-12 text-indigo-400" />
        </motion.div>

        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Session Complete!</h1>
        <p className="text-zinc-400 text-lg mb-12">Great job staying focused. Here's your summary.</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50 flex flex-col items-center"
          >
            <Trophy className="w-8 h-8 text-amber-400 mb-3" />
            <div className="text-3xl font-bold font-mono mb-1">+{result.pointsEarned}</div>
            <div className="text-sm text-zinc-400 uppercase tracking-wider font-medium">Points Earned</div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50 flex flex-col items-center"
          >
            <Target className="w-8 h-8 text-indigo-400 mb-3" />
            <div className="text-3xl font-bold font-mono mb-1">{result.topicsCompleted}</div>
            <div className="text-sm text-zinc-400 uppercase tracking-wider font-medium">Topics Done</div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50 flex flex-col items-center"
          >
            <Clock className="w-8 h-8 text-emerald-400 mb-3" />
            <div className="text-3xl font-bold font-mono mb-1">
              {Math.floor(result.totalTimeStudied / 60)}m
            </div>
            <div className="text-sm text-zinc-400 uppercase tracking-wider font-medium">Focused Time</div>
          </motion.div>
        </div>

        <div className="bg-zinc-950/50 rounded-2xl p-6 border border-zinc-800 mb-12 flex justify-between items-center text-left">
          <div>
            <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-1">All-Time Progress</h3>
            <div className="text-2xl font-bold text-zinc-100">{userStats.totalPoints} Total Points</div>
          </div>
          <div className="text-right">
            <div className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-1">Total Topics</div>
            <div className="text-2xl font-bold text-zinc-100">{userStats.totalTopicsCompleted}</div>
          </div>
        </div>

        <button
          onClick={onRestart}
          className="bg-white text-black hover:bg-zinc-200 rounded-full px-8 py-4 font-medium text-lg transition-all flex items-center justify-center gap-2 mx-auto"
        >
          <RotateCcw className="w-5 h-5" />
          Start New Session
        </button>
      </div>
    </motion.div>
  );
}
