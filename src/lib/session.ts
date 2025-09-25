// Session Management Utilities
// Based on docs/01_TECHNICAL_DOCUMENTATION.md

import { GameType, Session } from '../types/game';

export interface SessionConfig {
  sessionTimeout: number;        // 30 minutes
  cleanupInterval: number;       // 5 minutes
  maxSessionsPerIP: number;      // 10 sessions
  sessionCodeLength: number;     // 4 digits
}

export const DEFAULT_SESSION_CONFIG: SessionConfig = {
  sessionTimeout: 30 * 60 * 1000,  // 30분
  cleanupInterval: 5 * 60 * 1000,   // 5분마다 정리
  maxSessionsPerIP: 10,             // IP당 최대 세션 수
  sessionCodeLength: 4,             // 4자리 숫자 코드
};

// Generate session code (4-digit number)
export const generateSessionCode = (): string => {
  return Math.floor(1000 + Math.random() * 9000).toString();
};

// Generate unique session ID
export const generateSessionId = (): string => {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Get maximum sensors for game type
export const getMaxSensors = (gameType: GameType): number => {
  switch (gameType) {
    case 'solo': return 1;
    case 'dual': return 2;
    case 'multi': return 8;
    default: return 1;
  }
};

// Generate sensor ID based on game type and index
export const generateSensorId = (gameType: GameType, sensorIndex: number): string => {
  switch (gameType) {
    case 'solo':
      return 'sensor';
    case 'dual':
      return sensorIndex === 0 ? 'sensor1' : 'sensor2';
    case 'multi':
      return `player${sensorIndex + 1}`;
    default:
      return `sensor${sensorIndex + 1}`;
  }
};

// Validate session code format
export const isValidSessionCode = (code: string): boolean => {
  return /^\d{4}$/.test(code);
};

// Create session data structure
export const createSessionData = (gameId: string, gameType: GameType): Partial<Session> => {
  const sessionId = generateSessionId();
  const sessionCode = generateSessionCode();

  return {
    id: sessionId,
    code: sessionCode,
    gameId,
    gameType,
    maxSensors: getMaxSensors(gameType),
    connectedSensors: 0,
    state: 'waiting',
    createdAt: Date.now(),
    lastActivity: Date.now(),
  };
};

// Session URL helpers
export const createSensorUrl = (sessionCode: string, baseUrl?: string): string => {
  const base = baseUrl || window.location.origin;
  return `${base}/sensor.html?session=${sessionCode}`;
};

export const extractSessionCodeFromUrl = (url: string): string | null => {
  try {
    const urlObj = new URL(url);
    return urlObj.searchParams.get('session');
  } catch {
    return null;
  }
};