import { AppStatus, SwingDetectionConfig } from '../types';

// Status display configuration
export const STATUS_CONFIG: Record<AppStatus, { label: string; color: string }> = {
  idle: {
    label: 'Idle',
    color: '#6B7280', // gray
  },
  ready: {
    label: 'Ready',
    color: '#10B981', // green
  },
  detecting: {
    label: 'Detecting Swing...',
    color: '#3B82F6', // blue
  },
  recording: {
    label: 'Recording',
    color: '#EF4444', // red
  },
  analyzing: {
    label: 'Analyzing...',
    color: '#8B5CF6', // purple
  },
  feedback: {
    label: 'Feedback Ready',
    color: '#10B981', // green
  },
  error: {
    label: 'Error',
    color: '#EF4444', // red
  },
};

// App color palette
export const COLORS = {
  primary: '#10B981', // green
  secondary: '#3B82F6', // blue
  background: '#111827', // dark gray
  surface: '#1F2937', // slightly lighter gray
  text: '#F9FAFB', // white
  textSecondary: '#9CA3AF', // gray
  error: '#EF4444', // red
  warning: '#F59E0B', // amber
  success: '#10B981', // green
  positive: '#10B981', // green - for positive feedback
  suggestion: '#3B82F6', // blue - for suggestions
  correction: '#F59E0B', // amber - for corrections
};

// API configuration
export const API_CONFIG = {
  baseUrl: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001',
  timeout: 15000, // 15 seconds as per requirements
  retryAttempts: 3,
  retryDelayMs: 1000,
};

// Default swing detection configuration
export const DEFAULT_SWING_DETECTION_CONFIG: SwingDetectionConfig = {
  accelerometerThreshold: 2.5, // m/s² - threshold to detect swing start
  gyroscopeThreshold: 3.0, // rad/s - threshold for rotational motion
  cooldownMs: 2000, // 2 seconds between swing detections
  minSwingDurationMs: 500, // minimum swing duration
  maxSwingDurationMs: 5000, // maximum swing duration (auto-stop recording)
};

// Video recording configuration
export const VIDEO_CONFIG = {
  quality: '720p' as const,
  maxDurationSeconds: 10,
  codec: 'h264' as const,
};

// Sensor sampling rate (in milliseconds)
export const SENSOR_UPDATE_INTERVAL = 16; // ~60Hz
