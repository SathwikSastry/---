export type AppState = 'SETUP' | 'SESSION' | 'SUMMARY';

export interface Topic {
  id: string;
  name: string;
  durationMinutes: number;
}

export interface SessionItem {
  id: string;
  type: 'TOPIC' | 'BREAK';
  name: string;
  durationSeconds: number;
  topicId?: string;
}

export interface SessionResult {
  topicsCompleted: number;
  pointsEarned: number;
  totalTimeStudied: number; // in seconds
}

export interface UserStats {
  totalPoints: number;
  totalTopicsCompleted: number;
  totalTimeStudied: number;
}
