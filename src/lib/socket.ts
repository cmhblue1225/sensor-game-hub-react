// Socket.IO Client Configuration
// Based on docs/01_TECHNICAL_DOCUMENTATION.md

import { io, Socket } from 'socket.io-client';

export interface SocketConfig {
  url?: string;
  autoConnect?: boolean;
  reconnection?: boolean;
  maxReconnectionAttempts?: number;
  transports?: string[];
}

export const createSocketClient = (config: SocketConfig = {}): Socket => {
  const {
    url = import.meta.env.VITE_WS_URL || 'ws://localhost:3000',
    autoConnect = false,
    reconnection = true,
    maxReconnectionAttempts = 5,
    transports = ['websocket', 'polling']
  } = config;

  return io(url, {
    autoConnect,
    reconnection,
    maxReconnectionAttempts,
    transports,
    // CORS settings
    withCredentials: false,
    // Timeout settings
    timeout: 10000,
    // Connection retry settings
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  });
};

// Socket event names - from docs/01_TECHNICAL_DOCUMENTATION.md
export const SOCKET_EVENTS = {
  // Connection
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  CONNECT_ERROR: 'connect_error',

  // Session management (Client → Server)
  CREATE_SESSION: 'create-session',
  CONNECT_SENSOR: 'connect-sensor',
  START_GAME: 'start-game',
  SENSOR_DATA: 'sensor-data',
  PING: 'ping',

  // Session events (Server → Client)
  SESSION_CREATED: 'session-created',
  SENSOR_CONNECTED: 'sensor-connected',
  SENSOR_DISCONNECTED: 'sensor-disconnected',
  GAME_READY: 'game-ready',
  GAME_STARTED: 'game-started',

  // Data events (Server → Client)
  SENSOR_UPDATE: 'sensor-update',

  // Error events (Server → Client)
  SENSOR_ERROR: 'sensor-error',
  HOST_DISCONNECTED: 'host-disconnected',
} as const;

export type SocketEventName = typeof SOCKET_EVENTS[keyof typeof SOCKET_EVENTS];