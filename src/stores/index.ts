// Store Exports
// Centralized export for all Zustand stores

export { useGameStore } from './gameStore';
export type { GameStore, GameType, GameState, GameConfig, SensorData } from './gameStore';

export { useSessionStore } from './sessionStore';
export type { SessionStore, ConnectedSensor } from './sessionStore';

export { useUIStore } from './uiStore';
export type {
  UIStore,
  ThemeMode,
  Language,
  Notification,
  Modal,
  LoadingState
} from './uiStore';

// Store utilities for debugging and development
export const getStoreStates = () => {
  if (typeof window === 'undefined') return {};

  return {
    game: useGameStore.getState(),
    session: useSessionStore.getState(),
    ui: useUIStore.getState()
  };
};

// Reset all stores (useful for testing)
export const resetAllStores = () => {
  useGameStore.getState().resetGame();
  useSessionStore.getState().leaveSession();
  useUIStore.getState().clearNotifications();
  useUIStore.getState().clearModals();
  useUIStore.getState().clearAllLoading();
};

// Debug utilities
export const logStoreStates = () => {
  if (process.env.NODE_ENV === 'development') {
    console.group('Store States');
    console.log('Game Store:', useGameStore.getState());
    console.log('Session Store:', useSessionStore.getState());
    console.log('UI Store:', useUIStore.getState());
    console.groupEnd();
  }
};