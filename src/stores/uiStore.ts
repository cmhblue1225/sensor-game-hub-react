// UI State Management Store
// Based on docs/01_TECHNICAL_DOCUMENTATION.md

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

export type ThemeMode = 'light' | 'dark' | 'auto';
export type Language = 'ko' | 'en';

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: number;
  duration?: number; // Auto-dismiss after duration (ms)
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface Modal {
  id: string;
  type: 'alert' | 'confirm' | 'custom';
  title: string;
  content: string | React.ReactNode;
  onConfirm?: () => void;
  onCancel?: () => void;
  confirmText?: string;
  cancelText?: string;
}

export interface LoadingState {
  isLoading: boolean;
  message?: string;
  progress?: number; // 0-100 for progress bar
}

export interface UIStore {
  // Theme and Appearance
  theme: ThemeMode;
  language: Language;
  sidebarCollapsed: boolean;

  // Navigation
  currentView: string;
  previousView: string | null;
  navigationHistory: string[];

  // Notifications
  notifications: Notification[];
  maxNotifications: number;

  // Modals
  modals: Modal[];

  // Loading States
  globalLoading: LoadingState;
  componentLoading: Record<string, LoadingState>;

  // Device and Responsive
  isMobile: boolean;
  isTablet: boolean;
  screenWidth: number;
  screenHeight: number;
  orientation: 'portrait' | 'landscape';

  // Fullscreen
  isFullscreen: boolean;

  // Debug Mode
  debugMode: boolean;

  // Actions - Theme
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setLanguage: (language: Language) => void;

  // Actions - Layout
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;

  // Actions - Navigation
  setCurrentView: (view: string) => void;
  goBack: () => void;
  clearNavigationHistory: () => void;

  // Actions - Notifications
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;

  // Actions - Modals
  showModal: (modal: Omit<Modal, 'id'>) => void;
  hideModal: (id: string) => void;
  clearModals: () => void;

  // Actions - Loading
  setGlobalLoading: (loading: Partial<LoadingState>) => void;
  setComponentLoading: (component: string, loading: Partial<LoadingState>) => void;
  clearComponentLoading: (component: string) => void;
  clearAllLoading: () => void;

  // Actions - Device
  updateScreenSize: (width: number, height: number) => void;
  setOrientation: (orientation: 'portrait' | 'landscape') => void;

  // Actions - Fullscreen
  toggleFullscreen: () => void;

  // Actions - Debug
  toggleDebugMode: () => void;

  // Utilities
  isComponentLoading: (component: string) => boolean;
  hasActiveModal: () => boolean;
  getActiveModals: () => Modal[];
}

export const useUIStore = create<UIStore>()(
  persist(
    devtools(
      (set, get) => ({
        // Initial State
        theme: 'auto',
        language: 'ko',
        sidebarCollapsed: false,
        currentView: 'home',
        previousView: null,
        navigationHistory: ['home'],
        notifications: [],
        maxNotifications: 5,
        modals: [],
        globalLoading: { isLoading: false },
        componentLoading: {},
        isMobile: window.innerWidth <= 768,
        isTablet: window.innerWidth <= 1024 && window.innerWidth > 768,
        screenWidth: window.innerWidth,
        screenHeight: window.innerHeight,
        orientation: window.innerWidth > window.innerHeight ? 'landscape' : 'portrait',
        isFullscreen: false,
        debugMode: false,

        // Theme Actions
        setTheme: (theme) => set({ theme }),

        toggleTheme: () => {
          const currentTheme = get().theme;
          let newTheme: ThemeMode;

          if (currentTheme === 'auto') {
            newTheme = 'light';
          } else if (currentTheme === 'light') {
            newTheme = 'dark';
          } else {
            newTheme = 'auto';
          }

          set({ theme: newTheme });
          console.log(`Theme changed: ${currentTheme} → ${newTheme}`);
        },

        setLanguage: (language) => set({ language }),

        // Layout Actions
        setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

        toggleSidebar: () => set((state) => ({
          sidebarCollapsed: !state.sidebarCollapsed
        })),

        // Navigation Actions
        setCurrentView: (view) => {
          const state = get();
          const newHistory = [...state.navigationHistory.slice(-9), view]; // Keep last 10

          set({
            previousView: state.currentView,
            currentView: view,
            navigationHistory: newHistory
          });
        },

        goBack: () => {
          const state = get();
          if (state.previousView) {
            set({
              currentView: state.previousView,
              previousView: null
            });
          }
        },

        clearNavigationHistory: () => {
          const currentView = get().currentView;
          set({
            navigationHistory: [currentView],
            previousView: null
          });
        },

        // Notification Actions
        addNotification: (notification) => {
          const id = `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          const timestamp = Date.now();

          console.log('Notification added:', { ...notification, id, timestamp });

          set((state) => {
            const newNotification: Notification = { ...notification, id, timestamp };
            const notifications = [newNotification, ...state.notifications];

            // Auto-dismiss if duration is set
            if (notification.duration) {
              setTimeout(() => {
                get().removeNotification(id);
              }, notification.duration);
            }

            return {
              notifications: notifications.slice(0, state.maxNotifications)
            };
          });
        },

        removeNotification: (id) => set((state) => ({
          notifications: state.notifications.filter(n => n.id !== id)
        })),

        clearNotifications: () => set({ notifications: [] }),

        // Modal Actions
        showModal: (modal) => {
          const id = `modal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          const newModal: Modal = { ...modal, id };

          set((state) => ({
            modals: [...state.modals, newModal]
          }));
        },

        hideModal: (id) => set((state) => ({
          modals: state.modals.filter(m => m.id !== id)
        })),

        clearModals: () => set({ modals: [] }),

        // Loading Actions
        setGlobalLoading: (loading) => set((state) => ({
          globalLoading: { ...state.globalLoading, ...loading }
        })),

        setComponentLoading: (component, loading) => set((state) => ({
          componentLoading: {
            ...state.componentLoading,
            [component]: {
              ...state.componentLoading[component],
              ...loading
            }
          }
        })),

        clearComponentLoading: (component) => set((state) => {
          const newComponentLoading = { ...state.componentLoading };
          delete newComponentLoading[component];
          return { componentLoading: newComponentLoading };
        }),

        clearAllLoading: () => set({
          globalLoading: { isLoading: false },
          componentLoading: {}
        }),

        // Device Actions
        updateScreenSize: (width, height) => set({
          screenWidth: width,
          screenHeight: height,
          isMobile: width <= 768,
          isTablet: width <= 1024 && width > 768,
          orientation: width > height ? 'landscape' : 'portrait'
        }),

        setOrientation: (orientation) => set({ orientation }),

        // Fullscreen Actions
        toggleFullscreen: () => {
          const isFullscreen = !document.fullscreenElement;

          if (isFullscreen) {
            document.documentElement.requestFullscreen?.();
          } else {
            document.exitFullscreen?.();
          }

          set({ isFullscreen });
        },

        // Debug Actions
        toggleDebugMode: () => set((state) => ({
          debugMode: !state.debugMode
        })),

        // Utility Functions
        isComponentLoading: (component) => {
          return get().componentLoading[component]?.isLoading || false;
        },

        hasActiveModal: () => {
          return get().modals.length > 0;
        },

        getActiveModals: () => {
          return get().modals;
        }
      }),
      {
        name: 'ui-store-debug'
      }
    ),
    {
      name: 'ui-store',
      // Persist user preferences
      partialize: (state) => ({
        theme: state.theme,
        language: state.language,
        sidebarCollapsed: state.sidebarCollapsed,
        debugMode: state.debugMode
      })
    }
  )
);

// Window resize listener for responsive updates
if (typeof window !== 'undefined') {
  window.addEventListener('resize', () => {
    useUIStore.getState().updateScreenSize(window.innerWidth, window.innerHeight);
  });

  // Fullscreen change listener
  document.addEventListener('fullscreenchange', () => {
    useUIStore.setState({ isFullscreen: !!document.fullscreenElement });
  });
}