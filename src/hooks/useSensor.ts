// useSensor Hook - Sensor Data Processing System
// Based on docs/02_GAME_IMPLEMENTATION_GUIDE.md with iOS 13+ compatibility

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  DEFAULT_SENSOR_OPTIONS,
  isSensorSupported,
  needsPermission,
  requestSensorPermission,
  createThrottledFunction,
  normalizeSensorData,
  generateMockSensorData,
  detectShake,
  detectTap,
  calculateAccelerationMagnitude,
} from '../lib/sensor';

// Type definitions (avoiding import issues)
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

export interface SensorOptions {
  throttle?: number;
  sensitivity?: number;
  enableOrientation?: boolean;
  enableMotion?: boolean;
  enableRotationRate?: boolean;
}

export interface SensorPermission {
  granted: boolean;
  denied: boolean;
  prompt: boolean;
}

export interface UseSensorOptions extends SensorOptions {
  debug?: boolean;
  mockMode?: boolean;  // For development/testing without real sensors
}

export interface SensorState {
  sensorData: SensorData;
  permission: SensorPermission;
  active: boolean;
  supported: boolean;
  error: string | null;
}

export interface SensorGestures {
  shake: boolean;
  tap: { detected: boolean; direction: 'left' | 'right' | 'up' | 'down' | null };
  magnitude: number;
  lastShakeTime: number;
  lastTapTime: number;
}

export interface UseSensorReturn extends SensorState {
  requestPermission: () => Promise<SensorPermission>;
  startSensorCollection: () => Promise<void>;
  stopSensorCollection: () => void;
  gestures: SensorGestures;
  calibrate: () => void;
}

export const useSensor = (options: UseSensorOptions = {}): UseSensorReturn => {
  const {
    throttle = DEFAULT_SENSOR_OPTIONS.throttle,
    sensitivity = DEFAULT_SENSOR_OPTIONS.sensitivity,
    enableOrientation = DEFAULT_SENSOR_OPTIONS.enableOrientation,
    enableMotion = DEFAULT_SENSOR_OPTIONS.enableMotion,
    enableRotationRate = DEFAULT_SENSOR_OPTIONS.enableRotationRate,
    debug = false,
    mockMode = false,
  } = options;

  // State
  const [state, setState] = useState<SensorState>({
    sensorData: {},
    permission: { granted: false, denied: false, prompt: true },
    active: false,
    supported: isSensorSupported(),
    error: null,
  });

  const [gestures, setGestures] = useState<SensorGestures>({
    shake: false,
    tap: { detected: false, direction: null },
    magnitude: 0,
    lastShakeTime: 0,
    lastTapTime: 0,
  });

  // Refs
  const orientationListenerRef = useRef<((event: DeviceOrientationEvent) => void) | null>(null);
  const motionListenerRef = useRef<((event: DeviceMotionEvent) => void) | null>(null);
  const mockIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const calibrationRef = useRef({ alpha: 0, beta: 0, gamma: 0 });

  // Debug logging
  const log = useCallback((message: string, ...args: any[]) => {
    if (debug) {
      console.log(`[useSensor] ${message}`, ...args);
    }
  }, [debug]);

  // Request permissions
  const requestPermissionHandler = useCallback(async (): Promise<SensorPermission> => {
    if (mockMode) {
      const permission = { granted: true, denied: false, prompt: false };
      setState(prev => ({ ...prev, permission }));
      return permission;
    }

    if (!state.supported) {
      const permission = { granted: false, denied: true, prompt: false };
      setState(prev => ({ ...prev, permission, error: 'Sensors not supported on this device' }));
      return permission;
    }

    try {
      log('Requesting sensor permissions...');
      const permission = await requestSensorPermission();
      setState(prev => ({
        ...prev,
        permission,
        error: permission.denied ? 'Sensor permission denied' : null
      }));
      log('Permission result:', permission);
      return permission;
    } catch (error) {
      const permission = { granted: false, denied: true, prompt: false };
      setState(prev => ({
        ...prev,
        permission,
        error: `Permission request failed: ${error}`
      }));
      return permission;
    }
  }, [state.supported, mockMode, log]);

  // Process sensor data with gestures
  const processSensorData = useCallback((rawData: SensorData) => {
    const normalizedData = normalizeSensorData(rawData);

    // Apply sensitivity
    if (normalizedData.orientation) {
      normalizedData.orientation.alpha *= sensitivity;
      normalizedData.orientation.beta *= sensitivity;
      normalizedData.orientation.gamma *= sensitivity;
    }

    if (normalizedData.acceleration) {
      normalizedData.acceleration.x *= sensitivity;
      normalizedData.acceleration.y *= sensitivity;
      normalizedData.acceleration.z *= sensitivity;
    }

    if (normalizedData.rotationRate) {
      normalizedData.rotationRate.alpha *= sensitivity;
      normalizedData.rotationRate.beta *= sensitivity;
      normalizedData.rotationRate.gamma *= sensitivity;
    }

    // Update main sensor data
    setState(prev => ({ ...prev, sensorData: normalizedData }));

    // Process gestures
    if (normalizedData.acceleration) {
      const now = Date.now();
      const magnitude = calculateAccelerationMagnitude(normalizedData.acceleration);
      const shake = detectShake(normalizedData.acceleration);
      const tap = detectTap(normalizedData.acceleration);

      setGestures(prev => ({
        ...prev,
        magnitude,
        shake: shake && (now - prev.lastShakeTime > 500), // Debounce shakes
        tap: tap.detected && (now - prev.lastTapTime > 300) ? tap : { detected: false, direction: null }, // Debounce taps
        lastShakeTime: shake ? now : prev.lastShakeTime,
        lastTapTime: tap.detected ? now : prev.lastTapTime,
      }));
    }

    // Debug logging
    if (debug && Math.random() < 0.1) { // Log 10% of the time to avoid spam
      log('Sensor data:', normalizedData);
    }
  }, [sensitivity, debug, log]);

  // Create throttled sensor data processor
  const throttledProcess = useRef(createThrottledFunction(processSensorData, throttle));

  // Start sensor data collection
  const startSensorCollection = useCallback(async (): Promise<void> => {
    if (state.active) {
      log('Sensor collection already active');
      return;
    }

    if (mockMode) {
      log('Starting mock sensor data...');
      setState(prev => ({ ...prev, active: true, error: null }));

      mockIntervalRef.current = setInterval(() => {
        const mockData = generateMockSensorData();
        throttledProcess.current(mockData);
      }, throttle);

      return;
    }

    if (!state.permission.granted) {
      throw new Error('Sensor permission not granted');
    }

    log('Starting real sensor data collection...');
    setState(prev => ({ ...prev, active: true, error: null }));

    // Device Orientation Event (alpha, beta, gamma)
    if (enableOrientation) {
      const handleOrientation = (event: DeviceOrientationEvent) => {
        const orientationData: SensorData = {
          orientation: {
            alpha: event.alpha ?? 0,
            beta: event.beta ?? 0,
            gamma: event.gamma ?? 0,
          },
        };
        throttledProcess.current(orientationData);
      };

      orientationListenerRef.current = handleOrientation;
      window.addEventListener('deviceorientation', handleOrientation, true);
    }

    // Device Motion Event (acceleration, rotationRate)
    if (enableMotion || enableRotationRate) {
      const handleMotion = (event: DeviceMotionEvent) => {
        const motionData: SensorData = {};

        if (enableMotion && event.acceleration) {
          motionData.acceleration = {
            x: event.acceleration.x ?? 0,
            y: event.acceleration.y ?? 0,
            z: event.acceleration.z ?? 0,
          };
        }

        if (enableRotationRate && event.rotationRate) {
          motionData.rotationRate = {
            alpha: event.rotationRate.alpha ?? 0,
            beta: event.rotationRate.beta ?? 0,
            gamma: event.rotationRate.gamma ?? 0,
          };
        }

        throttledProcess.current(motionData);
      };

      motionListenerRef.current = handleMotion;
      window.addEventListener('devicemotion', handleMotion, true);
    }
  }, [state.active, state.permission.granted, mockMode, enableOrientation, enableMotion, enableRotationRate, throttle, log]);

  // Stop sensor data collection
  const stopSensorCollection = useCallback(() => {
    log('Stopping sensor data collection...');

    if (orientationListenerRef.current) {
      window.removeEventListener('deviceorientation', orientationListenerRef.current, true);
      orientationListenerRef.current = null;
    }

    if (motionListenerRef.current) {
      window.removeEventListener('devicemotion', motionListenerRef.current, true);
      motionListenerRef.current = null;
    }

    if (mockIntervalRef.current) {
      clearInterval(mockIntervalRef.current);
      mockIntervalRef.current = null;
    }

    setState(prev => ({ ...prev, active: false }));
  }, [log]);

  // Calibration (set current orientation as zero point)
  const calibrate = useCallback(() => {
    if (state.sensorData.orientation) {
      calibrationRef.current = {
        alpha: state.sensorData.orientation.alpha,
        beta: state.sensorData.orientation.beta,
        gamma: state.sensorData.orientation.gamma,
      };
      log('Sensor calibrated:', calibrationRef.current);
    }
  }, [state.sensorData.orientation, log]);

  // Initialize permissions on mount
  useEffect(() => {
    if (mockMode || !needsPermission()) {
      setState(prev => ({
        ...prev,
        permission: { granted: true, denied: false, prompt: false }
      }));
    }
  }, [mockMode]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSensorCollection();
    };
  }, [stopSensorCollection]);

  return {
    ...state,
    requestPermission: requestPermissionHandler,
    startSensorCollection,
    stopSensorCollection,
    gestures,
    calibrate,
  };
};