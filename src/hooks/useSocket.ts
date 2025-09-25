// useSocket Hook - Socket.IO Client Management
// Based on docs/01_TECHNICAL_DOCUMENTATION.md with CustomEvent pattern preservation

import { useState, useEffect, useRef, useCallback } from 'react';
import { Socket } from 'socket.io-client';
import { createSocketClient, SocketConfig, SOCKET_EVENTS } from '../lib/socket';

export interface UseSocketOptions extends SocketConfig {
  debug?: boolean;
}

export interface SocketState {
  socket: Socket | null;
  connected: boolean;
  connecting: boolean;
  error: string | null;
  reconnectAttempts: number;
}

export interface UseSocketReturn extends SocketState {
  connect: () => void;
  disconnect: () => void;
  emit: (event: string, data?: any) => void;
  on: (event: string, handler: (data: any) => void) => void;
  off: (event: string, handler?: (data: any) => void) => void;
  ping: () => Promise<number>;
}

export const useSocket = (options: UseSocketOptions = {}): UseSocketReturn => {
  const { debug = false, ...socketConfig } = options;

  // State
  const [state, setState] = useState<SocketState>({
    socket: null,
    connected: false,
    connecting: false,
    error: null,
    reconnectAttempts: 0,
  });

  // Refs for stable references
  const socketRef = useRef<Socket | null>(null);
  const eventHandlersRef = useRef<Map<string, ((data: any) => void)[]>>(new Map());

  // Debug logging
  const log = useCallback((message: string, ...args: any[]) => {
    if (debug) {
      console.log(`[useSocket] ${message}`, ...args);
    }
  }, [debug]);

  // Connect function
  const connect = useCallback(() => {
    if (socketRef.current?.connected) {
      log('Already connected');
      return;
    }

    setState(prev => ({ ...prev, connecting: true, error: null }));
    log('Connecting to socket...');

    const socket = createSocketClient(socketConfig);
    socketRef.current = socket;

    // Connection event handlers
    socket.on(SOCKET_EVENTS.CONNECT, () => {
      log('Socket connected');
      setState(prev => ({
        ...prev,
        socket,
        connected: true,
        connecting: false,
        error: null,
        reconnectAttempts: 0,
      }));
    });

    socket.on(SOCKET_EVENTS.DISCONNECT, (reason: string) => {
      log('Socket disconnected:', reason);
      setState(prev => ({
        ...prev,
        connected: false,
        connecting: false,
      }));
    });

    socket.on(SOCKET_EVENTS.CONNECT_ERROR, (error: Error) => {
      log('Socket connection error:', error);
      setState(prev => ({
        ...prev,
        connected: false,
        connecting: false,
        error: error.message,
        reconnectAttempts: prev.reconnectAttempts + 1,
      }));
    });

    // Re-attach existing event handlers
    eventHandlersRef.current.forEach((handlers, event) => {
      handlers.forEach(handler => {
        socket.on(event, handler);
      });
    });

    // Initiate connection
    socket.connect();
  }, [socketConfig, log]);

  // Disconnect function
  const disconnect = useCallback(() => {
    if (socketRef.current) {
      log('Disconnecting socket...');
      socketRef.current.disconnect();
      socketRef.current = null;
      setState(prev => ({
        ...prev,
        socket: null,
        connected: false,
        connecting: false,
      }));
    }
  }, [log]);

  // Emit function
  const emit = useCallback((event: string, data?: any) => {
    if (socketRef.current?.connected) {
      log(`Emitting event: ${event}`, data);
      socketRef.current.emit(event, data);
    } else {
      console.warn('[useSocket] Cannot emit - socket not connected:', event);
    }
  }, [log]);

  // Event listener management
  const on = useCallback((event: string, handler: (data: any) => void) => {
    // CRITICAL: Preserve CustomEvent pattern compatibility from original system
    const wrappedHandler = (data: any) => {
      // Support both CustomEvent pattern (event.detail || event) and direct data
      const eventData = data?.detail || data;
      handler(eventData);
    };

    log(`Adding event listener: ${event}`);

    // Store handler reference for cleanup and reconnection
    if (!eventHandlersRef.current.has(event)) {
      eventHandlersRef.current.set(event, []);
    }
    eventHandlersRef.current.get(event)!.push(wrappedHandler);

    // Attach to current socket if available
    if (socketRef.current) {
      socketRef.current.on(event, wrappedHandler);
    }
  }, [log]);

  const off = useCallback((event: string, handler?: (data: any) => void) => {
    log(`Removing event listener: ${event}`);

    if (handler) {
      // Remove specific handler
      const handlers = eventHandlersRef.current.get(event) || [];
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
      if (socketRef.current) {
        socketRef.current.off(event, handler);
      }
    } else {
      // Remove all handlers for event
      eventHandlersRef.current.delete(event);
      if (socketRef.current) {
        socketRef.current.off(event);
      }
    }
  }, [log]);

  // Ping function for connection testing
  const ping = useCallback((): Promise<number> => {
    return new Promise((resolve, reject) => {
      if (!socketRef.current?.connected) {
        reject(new Error('Socket not connected'));
        return;
      }

      const startTime = Date.now();
      socketRef.current.emit(SOCKET_EVENTS.PING, { timestamp: startTime });

      const handlePong = (data: any) => {
        const latency = Date.now() - startTime;
        socketRef.current?.off('pong', handlePong);
        resolve(latency);
      };

      socketRef.current.on('pong', handlePong);

      // Timeout after 5 seconds
      setTimeout(() => {
        socketRef.current?.off('pong', handlePong);
        reject(new Error('Ping timeout'));
      }, 5000);
    });
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
      eventHandlersRef.current.clear();
    };
  }, [disconnect]);

  return {
    ...state,
    connect,
    disconnect,
    emit,
    on,
    off,
    ping,
  };
};