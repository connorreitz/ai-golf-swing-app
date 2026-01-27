import { useState, useRef, useCallback } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { CameraState } from '../types';
import { VIDEO_CONFIG } from '../constants';

export interface RecordingResult {
  uri: string;
  duration: number;
}

export interface UseCameraReturn {
  cameraState: CameraState;
  cameraRef: React.RefObject<CameraView | null>;
  requestPermission: () => Promise<boolean>;
  startRecording: (onRecordingComplete: (result: RecordingResult) => void) => Promise<void>;
  stopRecording: () => void;
  flipCamera: () => void;
  onCameraReady: () => void;
  permissionError: string | null;
}

export function useCamera(): UseCameraReturn {
  const cameraRef = useRef<CameraView | null>(null);
  const [permission, requestPermissionAsync] = useCameraPermissions();
  const [isRecording, setIsRecording] = useState(false);
  const [cameraType, setCameraType] = useState<'front' | 'back'>('back');
  const [isReady, setIsReady] = useState(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const recordingStartTime = useRef<number | null>(null);

  const cameraState: CameraState = {
    hasPermission: permission?.granted ?? null,
    isRecording,
    cameraType,
    isReady,
  };

  const requestPermission = useCallback(async (): Promise<boolean> => {
    setPermissionError(null);

    try {
      const result = await requestPermissionAsync();

      if (!result.granted) {
        if (result.canAskAgain) {
          setPermissionError('Camera permission is required to record your golf swing. Please grant access.');
        } else {
          setPermissionError('Camera permission was denied. Please enable it in your device settings.');
        }
        return false;
      }

      return true;
    } catch (error) {
      setPermissionError('Failed to request camera permission. Please try again.');
      return false;
    }
  }, [requestPermissionAsync]);

  const startRecording = useCallback(async (
    onRecordingComplete: (result: RecordingResult) => void
  ): Promise<void> => {
    if (!cameraRef.current || isRecording) {
      return;
    }

    try {
      setIsRecording(true);
      recordingStartTime.current = Date.now();

      // recordAsync returns a promise that resolves when recording stops
      console.log('[useCamera] Starting recordAsync...');
      const video = await cameraRef.current.recordAsync({
        maxDuration: VIDEO_CONFIG.maxDurationSeconds,
      });
      console.log('[useCamera] recordAsync resolved:', video);

      const duration = recordingStartTime.current
        ? Date.now() - recordingStartTime.current
        : 0;

      setIsRecording(false);
      recordingStartTime.current = null;

      if (video?.uri) {
        console.log('[useCamera] Calling onRecordingComplete with uri:', video.uri);
        onRecordingComplete({
          uri: video.uri,
          duration,
        });
      } else {
        console.warn('[useCamera] No video URI returned from recordAsync');
      }
    } catch (error) {
      console.error('[useCamera] Recording error:', error);
      setIsRecording(false);
      recordingStartTime.current = null;
      throw error;
    }
  }, [isRecording]);

  const stopRecording = useCallback((): void => {
    if (!cameraRef.current || !isRecording) {
      return;
    }
    // This triggers the recordAsync promise to resolve
    cameraRef.current.stopRecording();
  }, [isRecording]);

  const flipCamera = useCallback((): void => {
    setCameraType((current) => (current === 'back' ? 'front' : 'back'));
  }, []);

  const onCameraReady = useCallback(() => {
    setIsReady(true);
  }, []);

  return {
    cameraState,
    cameraRef,
    requestPermission,
    startRecording,
    stopRecording,
    flipCamera,
    onCameraReady,
    permissionError,
  };
}
