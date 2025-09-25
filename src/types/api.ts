// API Types - Based on docs/01_TECHNICAL_DOCUMENTATION.md

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface SessionCreateRequest {
  gameId: string;
  gameType: 'solo' | 'dual' | 'multi';
}

export interface SessionCreateResponse {
  success: boolean;
  session?: {
    sessionId: string;
    sessionCode: string;
    gameType: string;
    maxSensors: number;
  };
  error?: string;
}

export interface SensorConnectRequest {
  sessionCode: string;
}

export interface SensorConnectResponse {
  success: boolean;
  connection?: {
    sessionId: string;
    sensorId: string;
    gameType: string;
    maxSensors: number;
  };
  error?: string;
}

export interface GameListResponse {
  games: Array<{
    id: string;
    title: string;
    description: string;
    path: string;
    icon: string;
    featured: boolean;
    category: string;
    difficulty: string;
    maxPlayers: number;
    tags: string[];
  }>;
  total: number;
  categories: string[];
}

export interface ServerStatsResponse {
  uptime: string;
  totalSessions: number;
  activeSessions: number;
  totalGames: number;
  gameTypes: Record<string, number>;
  version: string;
}

export interface AIMessage {
  type: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface AIGenerateGameRequest {
  userInput: string;
  gameType?: 'solo' | 'dual' | 'multi';
}

export interface AIGenerateGameResponse {
  success: boolean;
  game?: {
    generationId: string;
    gameSpec: any;
    gameCode: string;
    gameMetadata: any;
  };
  error?: string;
}