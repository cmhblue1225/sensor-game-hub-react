// Session State Management Store
// Based on docs/01_TECHNICAL_DOCUMENTATION.md

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

// Type definitions (avoiding import issues)
export type GameType = 'solo' | 'dual' | 'multi';
export type GameState = 'waiting' | 'ready' | 'playing' | 'paused' | 'finished';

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

export interface ConnectedSensor {
  id: string;
  socketId: string;
  ip: string;
  connectedAt: number;
  lastActivity: number;
  userAgent?: string;
}

export interface SessionStore {
  // Session State
  session: Session | null;
  sessionCode: string | null;

  // Connection State
  isHost: boolean;
  isSensor: boolean;
  connectedSensors: ConnectedSensor[];

  // Network State
  connecting: boolean;
  connected: boolean;
  error: string | null;
  lastPing: number;

  // Session Statistics
  totalSessions: number;
  successfulConnections: number;

  // Actions
  setSession: (session: Session | null) => void;
  setSessionCode: (code: string | null) => void;
  setIsHost: (isHost: boolean) => void;
  setIsSensor: (isSensor: boolean) => void;
  setConnecting: (connecting: boolean) => void;
  setConnected: (connected: boolean) => void;
  setError: (error: string | null) => void;
  updatePing: (latency: number) => void;

  // Sensor Management
  addSensor: (sensor: ConnectedSensor) => void;
  removeSensor: (sensorId: string) => void;
  updateSensorActivity: (sensorId: string, activity: number) => void;
  clearSensors: () => void;

  // Session Management
  createSession: (gameId: string, gameType: GameType) => void;
  joinSession: (sessionCode: string) => void;
  leaveSession: () => void;
  endSession: () => void;

  // Statistics
  recordConnection: (successful: boolean) => void;

  // Utilities
  getSensorCount: () => number;
  isSessionReady: () => boolean;
  canStartGame: () => boolean;
  getSessionUrl: () => string | null;
}

export const useSessionStore = create<SessionStore>()(
  devtools(
    (set, get) => ({
      // Initial State
      session: null,
      sessionCode: null,
      isHost: false,
      isSensor: false,
      connectedSensors: [],
      connecting: false,
      connected: false,
      error: null,
      lastPing: 0,
      totalSessions: parseInt(localStorage.getItem('totalSessions') || '0'),
      successfulConnections: parseInt(localStorage.getItem('successfulConnections') || '0'),

      // Basic Setters
      setSession: (session) => set({ session }),

      setSessionCode: (code) => set({ sessionCode: code }),

      setIsHost: (isHost) => set({ isHost, isSensor: !isHost }),

      setIsSensor: (isSensor) => set({ isSensor, isHost: !isSensor }),

      setConnecting: (connecting) => set({ connecting }),

      setConnected: (connected) => set({ connected, error: connected ? null : get().error }),

      setError: (error) => set({ error }),

      updatePing: (latency) => set({ lastPing: latency }),

      // Sensor Management
      addSensor: (sensor) => set((state) => {
        const existingIndex = state.connectedSensors.findIndex(s => s.id === sensor.id);
        if (existingIndex >= 0) {
          // Update existing sensor
          const updatedSensors = [...state.connectedSensors];
          updatedSensors[existingIndex] = sensor;
          return { connectedSensors: updatedSensors };
        } else {
          // Add new sensor
          return { connectedSensors: [...state.connectedSensors, sensor] };
        }
      }),

      removeSensor: (sensorId) => set((state) => ({
        connectedSensors: state.connectedSensors.filter(sensor => sensor.id !== sensorId)
      })),

      updateSensorActivity: (sensorId, activity) => set((state) => ({
        connectedSensors: state.connectedSensors.map(sensor =>
          sensor.id === sensorId ? { ...sensor, lastActivity: activity } : sensor
        )
      })),

      clearSensors: () => set({ connectedSensors: [] }),

      // Session Management
      createSession: (gameId, gameType) => {
        const state = get();

        set({
          connecting: true,
          error: null,
          isHost: true,
          isSensor: false
        });

        // This will be handled by useSession hook
        // Store just updates the UI state
      },

      joinSession: (sessionCode) => {
        set({
          sessionCode,
          connecting: true,
          error: null,
          isHost: false,
          isSensor: true
        });

        // This will be handled by useSession hook
        // Store just updates the UI state
      },

      leaveSession: () => {
        set({
          session: null,
          sessionCode: null,
          connectedSensors: [],
          isHost: false,
          isSensor: false,
          connected: false,
          connecting: false,
          error: null
        });
      },

      endSession: () => {
        const state = get();

        if (state.session) {
          state.recordConnection(true);
        }

        set({
          session: null,
          sessionCode: null,
          connectedSensors: [],
          isHost: false,
          isSensor: false,
          connected: false,
          connecting: false,
          error: null
        });
      },

      // Statistics
      recordConnection: (successful) => {
        const state = get();
        const newTotalSessions = state.totalSessions + 1;
        const newSuccessfulConnections = successful
          ? state.successfulConnections + 1
          : state.successfulConnections;

        set({
          totalSessions: newTotalSessions,
          successfulConnections: newSuccessfulConnections
        });

        localStorage.setItem('totalSessions', newTotalSessions.toString());
        localStorage.setItem('successfulConnections', newSuccessfulConnections.toString());
      },

      // Utility Functions
      getSensorCount: () => {
        return get().connectedSensors.length;
      },

      isSessionReady: () => {
        const state = get();
        return state.session !== null &&
               state.connected &&
               state.connectedSensors.length > 0 &&
               state.session.state === 'waiting';
      },

      canStartGame: () => {
        const state = get();
        return state.isHost &&
               state.isSessionReady() &&
               state.connectedSensors.length >= 1;
      },

      getSessionUrl: () => {
        const state = get();
        if (!state.sessionCode) return null;

        const baseUrl = window.location.origin;
        return `${baseUrl}/sensor.html?session=${state.sessionCode}`;
      }
    }),
    {
      name: 'session-store',
      // Only persist statistics
      partialize: (state) => ({
        totalSessions: state.totalSessions,
        successfulConnections: state.successfulConnections
      })
    }
  )
);