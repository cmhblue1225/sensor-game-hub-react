// Sensor Utilities
// Based on docs/02_GAME_IMPLEMENTATION_GUIDE.md with iOS 13+ support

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

export const DEFAULT_SENSOR_OPTIONS: Required<SensorOptions> = {
  throttle: 50,                    // 50ms interval (docs requirement)
  sensitivity: 1,                  // Default sensitivity
  enableOrientation: true,         // Enable orientation sensor
  enableMotion: true,              // Enable motion sensor
  enableRotationRate: true,        // Enable rotation rate sensor
};

// Check if device supports sensors
export const isSensorSupported = (): boolean => {
  return typeof window !== 'undefined' &&
         'DeviceOrientationEvent' in window &&
         'DeviceMotionEvent' in window;
};

// Check if iOS 13+ permission API is available
export const needsPermission = (): boolean => {
  return typeof (DeviceMotionEvent as any).requestPermission === 'function' ||
         typeof (DeviceOrientationEvent as any).requestPermission === 'function';
};

// Request sensor permissions (iOS 13+ compatibility)
export const requestSensorPermission = async (): Promise<SensorPermission> => {
  if (!isSensorSupported()) {
    return { granted: false, denied: true, prompt: false };
  }

  // iOS 13+ permission request
  if (needsPermission()) {
    try {
      // Request DeviceMotionEvent permission
      let motionPermission: PermissionState = 'granted';
      if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
        motionPermission = await (DeviceMotionEvent as any).requestPermission();
      }

      // Request DeviceOrientationEvent permission
      let orientationPermission: PermissionState = 'granted';
      if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
        orientationPermission = await (DeviceOrientationEvent as any).requestPermission();
      }

      const granted = motionPermission === 'granted' && orientationPermission === 'granted';
      const denied = motionPermission === 'denied' || orientationPermission === 'denied';

      return {
        granted,
        denied,
        prompt: !granted && !denied
      };
    } catch (error) {
      console.error('Permission request failed:', error);
      return { granted: false, denied: true, prompt: false };
    }
  }

  // For non-iOS or older iOS versions, assume granted
  return { granted: true, denied: false, prompt: false };
};

// Throttle function for sensor data
export const createThrottledFunction = <T extends (...args: any[]) => any>(
  func: T,
  delay: number
): T => {
  let lastCall = 0;
  return ((...args: any[]) => {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      return func(...args);
    }
  }) as T;
};

// Normalize sensor data (handle undefined values)
export const normalizeSensorData = (data: Partial<SensorData>): SensorData => {
  return {
    orientation: data.orientation ? {
      alpha: data.orientation.alpha ?? 0,
      beta: data.orientation.beta ?? 0,
      gamma: data.orientation.gamma ?? 0,
    } : undefined,
    acceleration: data.acceleration ? {
      x: data.acceleration.x ?? 0,
      y: data.acceleration.y ?? 0,
      z: data.acceleration.z ?? 0,
    } : undefined,
    rotationRate: data.rotationRate ? {
      alpha: data.rotationRate.alpha ?? 0,
      beta: data.rotationRate.beta ?? 0,
      gamma: data.rotationRate.gamma ?? 0,
    } : undefined,
  };
};

// Calculate acceleration magnitude (for shake detection)
export const calculateAccelerationMagnitude = (acceleration: { x: number; y: number; z: number }): number => {
  return Math.sqrt(acceleration.x ** 2 + acceleration.y ** 2 + acceleration.z ** 2);
};

// Detect shake gesture
export const detectShake = (acceleration: { x: number; y: number; z: number }, threshold: number = 15): boolean => {
  const magnitude = calculateAccelerationMagnitude(acceleration);
  return magnitude > threshold;
};

// Detect tap gesture
export const detectTap = (acceleration: { x: number; y: number; z: number }, threshold: number = 10): {
  detected: boolean;
  direction: 'left' | 'right' | 'up' | 'down' | null;
} => {
  const absX = Math.abs(acceleration.x);
  const absY = Math.abs(acceleration.y);
  const absZ = Math.abs(acceleration.z);

  if (absX > threshold && absX > absY && absX > absZ) {
    return {
      detected: true,
      direction: acceleration.x > 0 ? 'right' : 'left'
    };
  }

  if (absY > threshold && absY > absX && absY > absZ) {
    return {
      detected: true,
      direction: acceleration.y > 0 ? 'up' : 'down'
    };
  }

  return { detected: false, direction: null };
};

// Generate mock sensor data (for development/testing)
export const generateMockSensorData = (): SensorData => {
  const time = Date.now() * 0.001; // Convert to seconds for smooth animation

  return {
    orientation: {
      alpha: Math.sin(time * 0.5) * 180,      // Slow rotation
      beta: Math.sin(time * 0.7) * 45,        // Medium tilt
      gamma: Math.cos(time * 0.3) * 30,       // Slow side tilt
    },
    acceleration: {
      x: Math.sin(time * 2) * 2,              // Fast shake simulation
      y: Math.cos(time * 1.5) * 2,
      z: 9.8 + Math.sin(time) * 0.5,          // Gravity with slight variation
    },
    rotationRate: {
      alpha: Math.sin(time * 1.2) * 10,       // Rotation around Z-axis
      beta: Math.cos(time * 0.8) * 10,        // Rotation around X-axis
      gamma: Math.sin(time * 1.5) * 10,       // Rotation around Y-axis
    },
  };
};