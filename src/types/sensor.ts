// Sensor Types - Based on docs/02_GAME_IMPLEMENTATION_GUIDE.md

export interface OrientationData {
  alpha: number;  // 0-360° (compass direction)
  beta: number;   // -180~180° (front/back tilt)
  gamma: number;  // -90~90° (left/right tilt)
}

export interface AccelerationData {
  x: number;  // Left/right acceleration (m/s²)
  y: number;  // Up/down acceleration (m/s²)
  z: number;  // Front/back acceleration (m/s²)
}

export interface RotationRateData {
  alpha: number;  // Z-axis rotation speed (°/s)
  beta: number;   // X-axis rotation speed (°/s)
  gamma: number;  // Y-axis rotation speed (°/s)
}

export interface SensorData {
  orientation?: OrientationData;
  acceleration?: AccelerationData;
  rotationRate?: RotationRateData;
}

export interface SensorMessage {
  sensorId: string;
  gameType: GameType;
  data: SensorData;
  timestamp: number;
}

export interface SensorConnection {
  sessionId: string;
  sessionCode: string;
  sensorId: string;
  gameType: GameType;
  connectedAt: number;
}

export interface SensorPermission {
  granted: boolean;
  denied: boolean;
  prompt: boolean;
}

export interface SensorOptions {
  throttle?: number;        // Default: 50ms
  sensitivity?: number;     // Default: 1
  enableOrientation?: boolean;
  enableMotion?: boolean;
  enableRotationRate?: boolean;
}

export type GameType = 'solo' | 'dual' | 'multi';