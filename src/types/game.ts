// Game Types - Based on docs/01_TECHNICAL_DOCUMENTATION.md

export type GameType = 'solo' | 'dual' | 'multi';

export type GameState = 'waiting' | 'ready' | 'playing' | 'paused' | 'finished';

export interface GameConfig {
  enableSound: boolean;
  enableHaptic: boolean;
  difficulty: 'easy' | 'medium' | 'hard';
  theme: string;
}

export interface Game {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: string;
  version: string;
  author: string;
  created: string;
  sensors: string[];
  maxPlayers: number;
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'active' | 'inactive';
  featured: boolean;
  tags: string[];
  instructions: string[];
  controls: Record<string, string>;
  path: string;
  folderName?: string;
}

export interface Player {
  id: string;
  sensorId: string;
  position: { x: number; y: number; z?: number };
  score: number;
  color: string;
  lastUpdate: number;
  role?: string;
}

export interface GameStats {
  score: number;
  combo: number;
  maxCombo: number;
  startTime: number | null;
  gameTime: number;
  targetsCollected: number;
  totalTargets: number;
}

export interface Session {
  id: string;
  code: string;
  gameId: string;
  gameType: GameType;
  maxSensors: number;
  connectedSensors: number;
  state: GameState;
  host: {
    socketId: string;
    ip: string;
    connectedAt: number;
  };
  sensors: Map<string, any>;
  createdAt: number;
  lastActivity: number;
}