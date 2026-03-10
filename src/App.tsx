import React, { useState, useEffect } from 'react';
import SetupScreen from './components/SetupScreen';
import SessionScreen from './components/SessionScreen';
import SummaryScreen from './components/SummaryScreen';
import { AppState, Topic, SessionItem, SessionResult, UserStats } from './types';

const generateSessionItems = (topics: Topic[], breakDuration: number): SessionItem[] => {
  const items: SessionItem[] = [];
  topics.forEach((topic, index) => {
    items.push({
      id: `topic-${topic.id}`,
      type: 'TOPIC',
      name: topic.name,
      durationSeconds: topic.durationMinutes * 60,
      topicId: topic.id,
    });
    
    // Add a break after each topic except the last one
    if (index < topics.length - 1 && breakDuration > 0) {
      items.push({
        id: `break-${topic.id}`,
        type: 'BREAK',
        name: 'Rest Break',
        durationSeconds: breakDuration * 60,
      });
    }
  });
  return items;
};

export default function App() {
  const [appState, setAppState] = useState<AppState>('SETUP');
  const [sessionItems, setSessionItems] = useState<SessionItem[]>([]);
  const [sessionResult, setSessionResult] = useState<SessionResult | null>(null);
  const [userStats, setUserStats] = useState<UserStats>({
    totalPoints: 0,
    totalTopicsCompleted: 0,
    totalTimeStudied: 0,
  });

  useEffect(() => {
    const savedStats = localStorage.getItem('focusFlowStats');
    if (savedStats) {
      try {
        setUserStats(JSON.parse(savedStats));
      } catch (e) {
        console.error('Failed to parse saved stats', e);
      }
    }
  }, []);

  const saveStats = (newStats: UserStats) => {
    setUserStats(newStats);
    localStorage.setItem('focusFlowStats', JSON.stringify(newStats));
  };

  const handleStartSession = (topics: Topic[], breakDuration: number) => {
    const items = generateSessionItems(topics, breakDuration);
    setSessionItems(items);
    setAppState('SESSION');
  };

  const handleEndSession = (result: SessionResult) => {
    setSessionResult(result);
    setAppState('SUMMARY');
    
    const newStats = {
      totalPoints: userStats.totalPoints + result.pointsEarned,
      totalTopicsCompleted: userStats.totalTopicsCompleted + result.topicsCompleted,
      totalTimeStudied: userStats.totalTimeStudied + result.totalTimeStudied,
    };
    saveStats(newStats);
  };

  const handleRestart = () => {
    setAppState('SETUP');
    setSessionItems([]);
    setSessionResult(null);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 font-sans selection:bg-indigo-500/30">
      {appState === 'SETUP' && (
        <SetupScreen onStart={handleStartSession} userStats={userStats} />
      )}
      {appState === 'SESSION' && (
        <SessionScreen items={sessionItems} onEnd={handleEndSession} />
      )}
      {appState === 'SUMMARY' && sessionResult && (
        <SummaryScreen result={sessionResult} onRestart={handleRestart} userStats={userStats} />
      )}
    </div>
  );
}
