// useSession Hook - Session Management System
// Based on docs/01_TECHNICAL_DOCUMENTATION.md

import { useState, useCallback, useRef, useEffect } from 'react';
import { GameType, Session, GameState } from '../types/game';
import { SessionCreateRequest, SessionCreateResponse, ApiResponse } from '../types/api';
import { useSocket } from './useSocket';
import { SOCKET_EVENTS } from '../lib/socket';
import {
  createSessionData,
  createSensorUrl,
  isValidSessionCode,
  DEFAULT_SESSION_CONFIG
} from '../lib/session';

export interface UseSessionOptions {
  gameId: string;
  gameType: GameType;
  autoConnect?: boolean;
  debug?: boolean;
}

export interface SessionState {
  session: Session | null;
  loading: boolean;
  error: string | null;
  connectedSensors: string[];
  gameState: GameState;
}

export interface UseSessionReturn extends SessionState {
  createSession: () => Promise<Session>;
  connectToSession: (sessionCode: string) => Promise<any>;
  startGame: () => Promise<void>;
  endSession: () => void;
  getSensorUrl: () => string | null;
  isSessionReady: boolean;
}

export const useSession = (options: UseSessionOptions): UseSessionReturn => {
  const { gameId, gameType, autoConnect = true, debug = false } = options;

  // Socket connection
  const socket = useSocket({
    autoConnect,
    debug,
    reconnection: true,
    maxReconnectionAttempts: 5
  });

  // State
  const [state, setState] = useState<SessionState>({
    session: null,
    loading: false,
    error: null,
    connectedSensors: [],
    gameState: 'waiting',
  });

  // Refs
  const sessionTimeoutRef = useRef<NodeJS.Timeout>();

  // Debug logging
  const log = useCallback((message: string, ...args: any[]) => {
    if (debug) {
      console.log(`[useSession] ${message}`, ...args);
    }
  }, [debug]);

  // Create new session
  const createSession = useCallback(async (): Promise<Session> => {
    if (!socket.connected) {
      throw new Error('Socket not connected');
    }

    setState(prev => ({ ...prev, loading: true, error: null }));
    log('Creating session...', { gameId, gameType });

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Session creation timeout'));
      }, 10000);

      const handleResponse = (response: SessionCreateResponse) => {
        clearTimeout(timeout);

        if (response.success && response.session) {
          const sessionData: Session = {
            id: response.session.sessionId,
            code: response.session.sessionCode,
            gameId,
            gameType: response.session.gameType as GameType,
            maxSensors: response.session.maxSensors,
            connectedSensors: 0,
            state: 'waiting',
            host: {
              socketId: socket.socket?.id || '',
              ip: 'unknown',
              connectedAt: Date.now(),
            },
            sensors: new Map(),
            createdAt: Date.now(),
            lastActivity: Date.now(),
          };

          setState(prev => ({
            ...prev,
            session: sessionData,
            loading: false,
            error: null,
            gameState: 'waiting',
          }));

          log('Session created successfully:', sessionData);
          resolve(sessionData);

          // Set session timeout
          sessionTimeoutRef.current = setTimeout(() => {
            log('Session timed out');
            endSession();
          }, DEFAULT_SESSION_CONFIG.sessionTimeout);

        } else {
          setState(prev => ({ ...prev, loading: false, error: response.error || 'Session creation failed' }));
          reject(new Error(response.error || 'Session creation failed'));
        }
      };

      socket.on(SOCKET_EVENTS.SESSION_CREATED, handleResponse);

      const request: SessionCreateRequest = { gameId, gameType };
      socket.emit(SOCKET_EVENTS.CREATE_SESSION, request);
    });
  }, [socket, gameId, gameType, log]);

  // Connect to existing session (for sensors)
  const connectToSession = useCallback(async (sessionCode: string): Promise<any> => {
    if (!socket.connected) {
      throw new Error('Socket not connected');
    }

    if (!isValidSessionCode(sessionCode)) {
      throw new Error('Invalid session code format');
    }

    setState(prev => ({ ...prev, loading: true, error: null }));
    log('Connecting to session:', sessionCode);

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Session connection timeout'));
      }, 10000);

      const handleResponse = (response: any) => {
        clearTimeout(timeout);

        if (response.success && response.connection) {
          setState(prev => ({ ...prev, loading: false, error: null }));
          log('Connected to session successfully:', response.connection);
          resolve(response.connection);
        } else {
          setState(prev => ({ ...prev, loading: false, error: response.error || 'Session connection failed' }));
          reject(new Error(response.error || 'Session connection failed'));
        }
      };

      socket.on(SOCKET_EVENTS.SENSOR_CONNECTED, handleResponse);
      socket.emit(SOCKET_EVENTS.CONNECT_SENSOR, { sessionCode });
    });
  }, [socket, log]);

  // Start game
  const startGame = useCallback(async (): Promise<void> => {
    if (!state.session) {
      throw new Error('No active session');
    }

    if (state.connectedSensors.length === 0) {
      throw new Error('No sensors connected');
    }

    log('Starting game...');
    socket.emit(SOCKET_EVENTS.START_GAME, { sessionId: state.session.id });

    setState(prev => ({ ...prev, gameState: 'playing' }));
  }, [state.session, state.connectedSensors, socket, log]);

  // End session
  const endSession = useCallback(() => {
    log('Ending session...');

    if (sessionTimeoutRef.current) {
      clearTimeout(sessionTimeoutRef.current);
    }

    setState(prev => ({
      ...prev,
      session: null,
      connectedSensors: [],
      gameState: 'finished',
    }));
  }, [log]);

  // Get sensor connection URL
  const getSensorUrl = useCallback((): string | null => {
    if (!state.session) return null;
    return createSensorUrl(state.session.code);
  }, [state.session]);

  // Computed properties
  const isSessionReady = state.session !== null &&
                        state.connectedSensors.length > 0 &&
                        state.gameState === 'waiting';

  // Socket event handlers
  useEffect(() => {
    if (!socket.connected) return;

    // Handle sensor connections
    const handleSensorConnected = (data: any) => {
      log('Sensor connected:', data);
      setState(prev => ({
        ...prev,
        connectedSensors: [...prev.connectedSensors, data.sensorId],
      }));
    };

    const handleSensorDisconnected = (data: any) => {
      log('Sensor disconnected:', data);
      setState(prev => ({
        ...prev,
        connectedSensors: prev.connectedSensors.filter(id => id !== data.sensorId),
      }));
    };

    const handleGameReady = (data: any) => {
      log('Game ready:', data);
      setState(prev => ({ ...prev, gameState: 'ready' }));
    };

    const handleGameStarted = (data: any) => {
      log('Game started:', data);
      setState(prev => ({ ...prev, gameState: 'playing' }));
    };

    const handleHostDisconnected = () => {
      log('Host disconnected');
      endSession();
    };

    // Register event listeners
    socket.on(SOCKET_EVENTS.SENSOR_CONNECTED, handleSensorConnected);
    socket.on(SOCKET_EVENTS.SENSOR_DISCONNECTED, handleSensorDisconnected);
    socket.on(SOCKET_EVENTS.GAME_READY, handleGameReady);
    socket.on(SOCKET_EVENTS.GAME_STARTED, handleGameStarted);
    socket.on(SOCKET_EVENTS.HOST_DISCONNECTED, handleHostDisconnected);

    // Cleanup
    return () => {
      socket.off(SOCKET_EVENTS.SENSOR_CONNECTED, handleSensorConnected);
      socket.off(SOCKET_EVENTS.SENSOR_DISCONNECTED, handleSensorDisconnected);
      socket.off(SOCKET_EVENTS.GAME_READY, handleGameReady);
      socket.off(SOCKET_EVENTS.GAME_STARTED, handleGameStarted);
      socket.off(SOCKET_EVENTS.HOST_DISCONNECTED, handleHostDisconnected);
    };
  }, [socket, log, endSession]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (sessionTimeoutRef.current) {
        clearTimeout(sessionTimeoutRef.current);
      }
    };
  }, []);

  return {
    ...state,
    createSession,
    connectToSession,
    startGame,
    endSession,
    getSensorUrl,
    isSessionReady,
  };
};