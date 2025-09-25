// Game State Management Store
// Based on docs/01_TECHNICAL_DOCUMENTATION.md and docs/02_GAME_IMPLEMENTATION_GUIDE.md

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

// Type definitions (avoiding import issues)
export type GameType = 'solo' | 'dual' | 'multi';
export type GameState = 'waiting' | 'ready' | 'playing' | 'paused' | 'finished';

export interface GameConfig {
  enableSound: boolean;
  enableHaptic: boolean;
  difficulty: 'easy' | 'medium' | 'hard';
  theme: string;
}

// SensorData interface definition
export interface SensorData {
  orientation?: {
    alpha: number;
    beta: number;
    gamma: number;
  };
  acceleration?: {
    x: number;
    y: number;
    z: number;
  };
  rotationRate?: {
    alpha: number;
    beta: number;
    gamma: number;
  };
}

// Temporary GameDefinition type until AI system is implemented
export interface GameDefinition {
  id: string;
  name: string;
  description: string;
  duration: number;
  difficulty: 'easy' | 'medium' | 'hard';
  gameType: GameType;
}

// Temporary AI_GAMES placeholder
const AI_GAMES: Record<string, GameDefinition> = {};

export interface GameStore {
  // Game Configuration
  gameId: string | null;
  gameType: GameType;
  gameConfig: GameConfig | null;
  gameDefinition: GameDefinition | null;

  // Game State
  gameState: GameState;
  score: number;
  level: number;
  timeRemaining: number;

  // Sensor Data
  sensorData: Record<string, SensorData>;
  lastSensorUpdate: number;

  // Game Statistics
  totalGames: number;
  bestScore: number;
  averageScore: number;

  // Actions
  setGameId: (gameId: string | null) => void;
  setGameType: (gameType: GameType) => void;
  setGameConfig: (config: GameConfig) => void;
  setGameDefinition: (definition: GameDefinition) => void;
  setGameState: (state: GameState) => void;
  updateScore: (points: number) => void;
  setLevel: (level: number) => void;
  setTimeRemaining: (time: number) => void;
  updateSensorData: (sensorId: string, data: SensorData) => void;

  // Game Actions
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  endGame: () => void;
  resetGame: () => void;

  // Statistics
  recordGameResult: (finalScore: number) => void;

  // Initialization
  initializeGame: (gameId: string, gameType: GameType, config?: GameConfig) => void;

  // Utilities
  isGameActive: () => boolean;
  canStartGame: () => boolean;
  getCurrentGame: () => GameDefinition | null;
}

export const useGameStore = create<GameStore>()(
  devtools(
    (set, get) => ({
      // Initial State
      gameId: null,
      gameType: 'solo',
      gameConfig: null,
      gameDefinition: null,
      gameState: 'waiting',
      score: 0,
      level: 1,
      timeRemaining: 0,
      sensorData: {},
      lastSensorUpdate: 0,
      totalGames: parseInt(localStorage.getItem('totalGames') || '0'),
      bestScore: parseInt(localStorage.getItem('bestScore') || '0'),
      averageScore: parseInt(localStorage.getItem('averageScore') || '0'),

      // Basic Setters
      setGameId: (gameId) => set({ gameId }),

      setGameType: (gameType) => {
        console.log(`Game type set to: ${gameType}`);
        set({ gameType });
      },

      setGameConfig: (config) => set({ gameConfig: config }),

      setGameDefinition: (definition) => set({
        gameDefinition: definition,
        timeRemaining: definition?.duration || 0
      }),

      setGameState: (state) => set({ gameState: state }),

      updateScore: (points) => set((state) => ({
        score: Math.max(0, state.score + points)
      })),

      setLevel: (level) => set({ level }),

      setTimeRemaining: (time) => set({ timeRemaining: Math.max(0, time) }),

      updateSensorData: (sensorId, data) => set((state) => ({
        sensorData: {
          ...state.sensorData,
          [sensorId]: data
        },
        lastSensorUpdate: Date.now()
      })),

      // Game Control Actions
      startGame: () => {
        const state = get();
        if (!state.canStartGame()) return;

        set({
          gameState: 'playing',
          score: 0,
          timeRemaining: state.gameDefinition?.duration || 60
        });
      },

      pauseGame: () => {
        const state = get();
        if (state.gameState === 'playing') {
          set({ gameState: 'paused' });
        }
      },

      resumeGame: () => {
        const state = get();
        if (state.gameState === 'paused') {
          set({ gameState: 'playing' });
        }
      },

      endGame: () => {
        const state = get();
        if (state.gameState === 'playing' || state.gameState === 'paused') {
          state.recordGameResult(state.score);
          set({ gameState: 'finished' });
        }
      },

      resetGame: () => set({
        gameState: 'waiting',
        score: 0,
        level: 1,
        timeRemaining: 0,
        sensorData: {},
        lastSensorUpdate: 0
      }),

      // Statistics Management
      recordGameResult: (finalScore) => {
        const state = get();
        const newTotalGames = state.totalGames + 1;
        const newBestScore = Math.max(state.bestScore, finalScore);
        const newAverageScore = Math.round(
          ((state.averageScore * state.totalGames) + finalScore) / newTotalGames
        );

        // Update state
        set({
          totalGames: newTotalGames,
          bestScore: newBestScore,
          averageScore: newAverageScore
        });

        // Persist to localStorage
        localStorage.setItem('totalGames', newTotalGames.toString());
        localStorage.setItem('bestScore', newBestScore.toString());
        localStorage.setItem('averageScore', newAverageScore.toString());
      },

      // Game Initialization
      initializeGame: (gameId, gameType, config) => {
        const gameDefinition = AI_GAMES[gameId];

        set({
          gameId,
          gameType,
          gameConfig: config || {
            enableSound: true,
            enableHaptic: true,
            difficulty: 'medium',
            theme: 'default'
          },
          gameDefinition,
          gameState: 'waiting',
          score: 0,
          level: 1,
          timeRemaining: gameDefinition?.duration || 60,
          sensorData: {},
          lastSensorUpdate: 0
        });
      },

      // Utility Functions
      isGameActive: () => {
        const state = get();
        return state.gameState === 'playing' || state.gameState === 'paused';
      },

      canStartGame: () => {
        const state = get();
        return state.gameId !== null &&
               state.gameDefinition !== null &&
               state.gameState === 'waiting';
      },

      getCurrentGame: () => {
        const state = get();
        return state.gameDefinition;
      }
    }),
    {
      name: 'game-store',
      // Only persist user preferences and statistics
      partialize: (state) => ({
        totalGames: state.totalGames,
        bestScore: state.bestScore,
        averageScore: state.averageScore
      })
    }
  )
);