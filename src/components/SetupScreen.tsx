import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Play, Trash2, Clock, Trophy, Target } from 'lucide-react';
import { Topic, UserStats } from '../types';

interface SetupScreenProps {
  onStart: (topics: Topic[], breakDuration: number) => void;
  userStats: UserStats;
}

export default function SetupScreen({ onStart, userStats }: SetupScreenProps) {
  const [topics, setTopics] = useState<Topic[]>([
    { id: '1', name: 'Mathematics', durationMinutes: 25 },
  ]);
  const [newTopicName, setNewTopicName] = useState('');
  const [newTopicDuration, setNewTopicDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);

  const handleAddTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicName.trim()) return;
    
    setTopics([
      ...topics,
      {
        id: Date.now().toString(),
        name: newTopicName.trim(),
        durationMinutes: newTopicDuration,
      },
    ]);
    setNewTopicName('');
  };

  const handleRemoveTopic = (id: string) => {
    setTopics(topics.filter((t) => t.id !== id));
  };

  const handleStart = () => {
    if (topics.length > 0) {
      onStart(topics, breakDuration);
    }
  };

  const totalDuration = topics.reduce((acc, t) => acc + t.durationMinutes, 0) + 
    (topics.length > 1 ? (topics.length - 1) * breakDuration : 0);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-3xl mx-auto p-6 pt-12 md:pt-24"
    >
      <div className="flex flex-col md:flex-row gap-8 items-start">
        
        {/* Left Column: Setup */}
        <div className="flex-1 w-full space-y-8">
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">Focus Flow</h1>
            <p className="text-zinc-400">Plan your study session and stay focused.</p>
          </div>

          <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
            <h2 className="text-lg font-medium mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-indigo-400" />
              Study Topics
            </h2>
            
            <div className="space-y-3 mb-6">
              {topics.map((topic) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  key={topic.id} 
                  className="flex items-center justify-between bg-zinc-800/50 p-3 rounded-xl border border-zinc-700/50"
                >
                  <span className="font-medium">{topic.name}</span>
                  <div className="flex items-center gap-4">
                    <span className="text-zinc-400 text-sm">{topic.durationMinutes} min</span>
                    <button 
                      onClick={() => handleRemoveTopic(topic.id)}
                      className="text-zinc-500 hover:text-red-400 transition-colors p-1"
                      aria-label="Remove topic"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
              {topics.length === 0 && (
                <div className="text-center py-6 text-zinc-500 text-sm border border-dashed border-zinc-700 rounded-xl">
                  No topics added yet. Add one below to get started.
                </div>
              )}
            </div>

            <form onSubmit={handleAddTopic} className="flex gap-3">
              <input
                type="text"
                value={newTopicName}
                onChange={(e) => setNewTopicName(e.target.value)}
                placeholder="Topic name..."
                className="flex-1 bg-zinc-950 border border-zinc-700 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
              />
              <input
                type="number"
                value={newTopicDuration}
                onChange={(e) => setNewTopicDuration(Number(e.target.value))}
                min="1"
                max="120"
                className="w-20 bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all text-center"
              />
              <button 
                type="submit"
                disabled={!newTopicName.trim()}
                className="bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl px-4 py-2 transition-colors flex items-center justify-center"
              >
                <Plus className="w-5 h-5" />
              </button>
            </form>
          </div>

          <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-medium flex items-center gap-2">
                <Clock className="w-5 h-5 text-emerald-400" />
                Break Duration
              </h2>
              <p className="text-sm text-zinc-400 mt-1">Time to rest between topics</p>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="number"
                value={breakDuration}
                onChange={(e) => setBreakDuration(Number(e.target.value))}
                min="0"
                max="30"
                className="w-20 bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all text-center"
              />
              <span className="text-zinc-400">min</span>
            </div>
          </div>

          <button
            onClick={handleStart}
            disabled={topics.length === 0}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl py-4 font-medium text-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
          >
            <Play className="w-5 h-5 fill-current" />
            Start Session ({totalDuration} min)
          </button>
        </div>

        {/* Right Column: Stats */}
        <div className="w-full md:w-64 space-y-4">
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
            <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-4">Your Progress</h3>
            
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2 text-amber-400 mb-1">
                  <Trophy className="w-4 h-4" />
                  <span className="text-sm font-medium">Total Points</span>
                </div>
                <div className="text-3xl font-bold font-mono">{userStats.totalPoints}</div>
              </div>
              
              <div>
                <div className="flex items-center gap-2 text-indigo-400 mb-1">
                  <Target className="w-4 h-4" />
                  <span className="text-sm font-medium">Topics Completed</span>
                </div>
                <div className="text-2xl font-bold font-mono">{userStats.totalTopicsCompleted}</div>
              </div>
              
              <div>
                <div className="flex items-center gap-2 text-emerald-400 mb-1">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm font-medium">Time Studied</span>
                </div>
                <div className="text-2xl font-bold font-mono">
                  {Math.floor(userStats.totalTimeStudied / 3600)}h {Math.floor((userStats.totalTimeStudied % 3600) / 60)}m
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
}
