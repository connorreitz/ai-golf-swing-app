// App Status States
export type AppStatus =
  | 'idle'
  | 'ready'
  | 'detecting'
  | 'recording'
  | 'analyzing'
  | 'feedback'
  | 'error';

// Session represents the current practice session state
export interface Session {
  id: string;
  status: AppStatus;
  startedAt: Date | null;
  swingCount: number;
  lastSwingAt: Date | null;
}

// Raw sensor data from accelerometer/gyroscope
export interface SensorData {
  x: number;
  y: number;
  z: number;
  timestamp: number;
}

// Swing data captured during recording
export interface SwingData {
  id: string;
  videoUri: string;
  videoBase64?: string;
  duration: number;
  capturedAt: Date;
  sensorData: {
    accelerometer: SensorData[];
    gyroscope: SensorData[];
  };
}

// Individual feedback point from analysis
export interface FeedbackPoint {
  category: 'grip' | 'stance' | 'backswing' | 'downswing' | 'impact' | 'follow-through' | 'general';
  message: string;
  severity: 'positive' | 'suggestion' | 'correction';
}

// Response from the swing analysis API
export interface FeedbackResponse {
  success: boolean;
  swingId: string;
  overallScore?: number;
  feedback: FeedbackPoint[];
  summary: string;
  analyzedAt: Date;
}

// Error response from API
export interface ApiError {
  code: string;
  message: string;
  details?: string;
}

// Camera state
export interface CameraState {
  hasPermission: boolean | null;
  isRecording: boolean;
  cameraType: 'front' | 'back';
  isReady: boolean;
}

// Swing detection configuration
export interface SwingDetectionConfig {
  accelerometerThreshold: number;
  gyroscopeThreshold: number;
  cooldownMs: number;
  minSwingDurationMs: number;
  maxSwingDurationMs: number;
}
