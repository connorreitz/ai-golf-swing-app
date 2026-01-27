import { useState, useRef, useCallback, useEffect } from 'react';
import { Accelerometer, Gyroscope } from 'expo-sensors';
import { SensorData, SwingDetectionConfig } from '../types';
import { DEFAULT_SWING_DETECTION_CONFIG, SENSOR_UPDATE_INTERVAL } from '../constants';

// Swing detection states
export type SwingDetectionState = 'idle' | 'detecting' | 'swing_detected' | 'cooldown';

export interface UseSwingDetectionReturn {
  detectionState: SwingDetectionState;
  isDetecting: boolean;
  lastSwingTimestamp: number | null;
  currentMotionMagnitude: number;
  sensorData: {
    accelerometer: SensorData[];
    gyroscope: SensorData[];
  };
  startDetection: () => void;
  stopDetection: () => void;
  resetDetection: () => void;
  config: SwingDetectionConfig;
  updateConfig: (newConfig: Partial<SwingDetectionConfig>) => void;
}

// Calculate magnitude of 3D vector
function calculateMagnitude(x: number, y: number, z: number): number {
  return Math.sqrt(x * x + y * y + z * z);
}

export function useSwingDetection(
  onSwingStart?: () => void,
  onSwingEnd?: () => void,
  initialConfig: Partial<SwingDetectionConfig> = {}
): UseSwingDetectionReturn {
  // Configuration state
  const [config, setConfig] = useState<SwingDetectionConfig>({
    ...DEFAULT_SWING_DETECTION_CONFIG,
    ...initialConfig,
  });

  // Detection state
  const [detectionState, setDetectionState] = useState<SwingDetectionState>('idle');
  const [currentMotionMagnitude, setCurrentMotionMagnitude] = useState(0);
  const [lastSwingTimestamp, setLastSwingTimestamp] = useState<number | null>(null);

  // Refs for sensor data and subscriptions
  const accelerometerData = useRef<SensorData[]>([]);
  const gyroscopeData = useRef<SensorData[]>([]);
  const accelerometerSubscription = useRef<{ remove: () => void } | null>(null);
  const gyroscopeSubscription = useRef<{ remove: () => void } | null>(null);
  const swingStartTime = useRef<number | null>(null);
  const cooldownTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const maxDurationTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Refs to track detection without triggering re-renders
  const isSwingInProgress = useRef(false);
  const settleSampleCount = useRef(0);
  const SETTLE_SAMPLES_REQUIRED = 10; // Number of low-motion samples to confirm swing end

  // Cleanup function for subscriptions
  const cleanupSubscriptions = useCallback(() => {
    if (accelerometerSubscription.current) {
      accelerometerSubscription.current.remove();
      accelerometerSubscription.current = null;
    }
    if (gyroscopeSubscription.current) {
      gyroscopeSubscription.current.remove();
      gyroscopeSubscription.current = null;
    }
    if (cooldownTimeout.current) {
      clearTimeout(cooldownTimeout.current);
      cooldownTimeout.current = null;
    }
    if (maxDurationTimeout.current) {
      clearTimeout(maxDurationTimeout.current);
      maxDurationTimeout.current = null;
    }
  }, []);

  // Handle swing end detection
  const handleSwingEnd = useCallback(() => {
    if (!isSwingInProgress.current) return;

    isSwingInProgress.current = false;
    const endTime = Date.now();
    const swingDuration = swingStartTime.current ? endTime - swingStartTime.current : 0;

    // Clear max duration timeout
    if (maxDurationTimeout.current) {
      clearTimeout(maxDurationTimeout.current);
      maxDurationTimeout.current = null;
    }

    // Only call callback if swing was long enough
    if (swingDuration >= config.minSwingDurationMs) {
      setLastSwingTimestamp(endTime);
      onSwingEnd?.();
    }

    // Enter cooldown state
    setDetectionState('cooldown');
    cooldownTimeout.current = setTimeout(() => {
      setDetectionState('detecting');
      settleSampleCount.current = 0;
    }, config.cooldownMs);
  }, [config.minSwingDurationMs, config.cooldownMs, onSwingEnd]);

  // Handle swing start detection
  const handleSwingStart = useCallback(() => {
    if (isSwingInProgress.current || detectionState === 'cooldown') return;

    isSwingInProgress.current = true;
    swingStartTime.current = Date.now();
    settleSampleCount.current = 0;
    setDetectionState('swing_detected');

    onSwingStart?.();

    // Set max duration timeout
    maxDurationTimeout.current = setTimeout(() => {
      handleSwingEnd();
    }, config.maxSwingDurationMs);
  }, [detectionState, config.maxSwingDurationMs, onSwingStart, handleSwingEnd]);

  // Process sensor data
  const processSensorData = useCallback(
    (accelMagnitude: number, gyroMagnitude: number) => {
      // Calculate combined motion magnitude (weighted)
      const combinedMagnitude = (accelMagnitude * 0.6) + (gyroMagnitude * 0.4);
      setCurrentMotionMagnitude(combinedMagnitude);

      // Detect swing start: high acceleration or rotation
      if (!isSwingInProgress.current && detectionState === 'detecting') {
        const isHighAcceleration = accelMagnitude > config.accelerometerThreshold;
        const isHighRotation = gyroMagnitude > config.gyroscopeThreshold;

        if (isHighAcceleration || isHighRotation) {
          handleSwingStart();
        }
      }

      // Detect swing end: motion has settled
      if (isSwingInProgress.current) {
        const isLowMotion =
          accelMagnitude < config.accelerometerThreshold * 0.5 &&
          gyroMagnitude < config.gyroscopeThreshold * 0.5;

        if (isLowMotion) {
          settleSampleCount.current++;
          if (settleSampleCount.current >= SETTLE_SAMPLES_REQUIRED) {
            handleSwingEnd();
          }
        } else {
          settleSampleCount.current = 0;
        }
      }
    },
    [detectionState, config, handleSwingStart, handleSwingEnd]
  );

  // Start sensor subscriptions
  const startDetection = useCallback(() => {
    // Reset sensor data
    accelerometerData.current = [];
    gyroscopeData.current = [];
    settleSampleCount.current = 0;

    // Set update intervals
    Accelerometer.setUpdateInterval(SENSOR_UPDATE_INTERVAL);
    Gyroscope.setUpdateInterval(SENSOR_UPDATE_INTERVAL);

    // Latest readings for processing
    let latestAccel = { x: 0, y: 0, z: 0 };
    let latestGyro = { x: 0, y: 0, z: 0 };

    // Subscribe to accelerometer
    accelerometerSubscription.current = Accelerometer.addListener((data) => {
      const timestamp = Date.now();
      const sensorData: SensorData = { ...data, timestamp };
      accelerometerData.current.push(sensorData);
      latestAccel = data;

      // Keep only last 5 seconds of data
      const cutoff = timestamp - 5000;
      accelerometerData.current = accelerometerData.current.filter(
        (d) => d.timestamp > cutoff
      );

      // Process with latest gyro data
      const accelMag = calculateMagnitude(latestAccel.x, latestAccel.y, latestAccel.z);
      const gyroMag = calculateMagnitude(latestGyro.x, latestGyro.y, latestGyro.z);
      processSensorData(accelMag, gyroMag);
    });

    // Subscribe to gyroscope
    gyroscopeSubscription.current = Gyroscope.addListener((data) => {
      const timestamp = Date.now();
      const sensorData: SensorData = { ...data, timestamp };
      gyroscopeData.current.push(sensorData);
      latestGyro = data;

      // Keep only last 5 seconds of data
      const cutoff = timestamp - 5000;
      gyroscopeData.current = gyroscopeData.current.filter(
        (d) => d.timestamp > cutoff
      );
    });

    setDetectionState('detecting');
  }, [processSensorData]);

  // Stop detection
  const stopDetection = useCallback(() => {
    cleanupSubscriptions();
    isSwingInProgress.current = false;
    swingStartTime.current = null;
    settleSampleCount.current = 0;
    setDetectionState('idle');
    setCurrentMotionMagnitude(0);
  }, [cleanupSubscriptions]);

  // Reset detection (go back to detecting state)
  const resetDetection = useCallback(() => {
    if (cooldownTimeout.current) {
      clearTimeout(cooldownTimeout.current);
      cooldownTimeout.current = null;
    }
    isSwingInProgress.current = false;
    swingStartTime.current = null;
    settleSampleCount.current = 0;
    setDetectionState('detecting');
  }, []);

  // Update configuration
  const updateConfig = useCallback((newConfig: Partial<SwingDetectionConfig>) => {
    setConfig((prev) => ({ ...prev, ...newConfig }));
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanupSubscriptions();
    };
  }, [cleanupSubscriptions]);

  return {
    detectionState,
    isDetecting: detectionState === 'detecting',
    lastSwingTimestamp,
    currentMotionMagnitude,
    sensorData: {
      accelerometer: accelerometerData.current,
      gyroscope: gyroscopeData.current,
    },
    startDetection,
    stopDetection,
    resetDetection,
    config,
    updateConfig,
  };
}
