import React, { useEffect, useImperativeHandle, forwardRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { CameraView } from 'expo-camera';
import { useCamera, RecordingResult } from '../hooks/useCamera';
import { COLORS } from '../constants';

interface CameraPreviewProps {
  onRecordingComplete?: (result: RecordingResult) => void;
  isSessionActive?: boolean;
}

export interface CameraPreviewRef {
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  isRecording: boolean;
  isReady: boolean;
}

export const CameraPreview = forwardRef<CameraPreviewRef, CameraPreviewProps>(
  function CameraPreview(
    { onRecordingComplete, isSessionActive = false },
    ref
  ): React.ReactElement {
    const {
      cameraState,
      cameraRef,
      requestPermission,
      startRecording,
      stopRecording,
      flipCamera,
      onCameraReady,
      permissionError,
    } = useCamera();

    // Expose imperative methods via ref
    useImperativeHandle(
      ref,
      () => ({
        startRecording: async () => {
          if (onRecordingComplete && !cameraState.isRecording) {
            await startRecording(onRecordingComplete);
          }
        },
        stopRecording: () => {
          if (cameraState.isRecording) {
            stopRecording();
          }
        },
        isRecording: cameraState.isRecording,
        isReady: cameraState.isReady,
      }),
      [cameraState.isRecording, cameraState.isReady, startRecording, stopRecording, onRecordingComplete]
    );

    // Request permission on mount
    useEffect(() => {
      if (cameraState.hasPermission === null) {
        requestPermission();
      }
    }, [cameraState.hasPermission, requestPermission]);

    // Handle recording toggle (for manual button press)
    const handleRecordPress = async () => {
      if (cameraState.isRecording) {
        stopRecording();
      } else if (onRecordingComplete) {
        await startRecording(onRecordingComplete);
      }
    };

    // Permission not yet determined
    if (cameraState.hasPermission === null) {
      return (
        <View style={styles.container}>
          <View style={styles.messageContainer}>
            <Text style={styles.messageText}>Requesting camera permission...</Text>
          </View>
        </View>
      );
    }

    // Permission denied
    if (cameraState.hasPermission === false) {
      return (
        <View style={styles.container}>
          <View style={styles.messageContainer}>
            <Text style={styles.errorText}>{permissionError}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={requestPermission}>
              <Text style={styles.retryButtonText}>Request Permission</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.container}>
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing={cameraState.cameraType}
          mode="video"
          onCameraReady={onCameraReady}
        >
          {/* Recording indicator */}
          {cameraState.isRecording && (
            <View style={styles.recordingIndicator}>
              <View style={styles.recordingDot} />
              <Text style={styles.recordingText}>REC</Text>
            </View>
          )}

          {/* Camera controls overlay */}
          <View style={styles.controlsOverlay}>
            {/* Flip camera button */}
            <TouchableOpacity
              style={styles.flipButton}
              onPress={flipCamera}
              disabled={cameraState.isRecording}
            >
              <Text style={styles.flipButtonText}>⟲</Text>
            </TouchableOpacity>

            {/* Record button */}
            {isSessionActive && (
              <TouchableOpacity
                style={[
                  styles.recordButton,
                  cameraState.isRecording && styles.recordButtonActive,
                ]}
                onPress={handleRecordPress}
                disabled={!cameraState.isReady}
              >
                <View
                  style={[
                    styles.recordButtonInner,
                    cameraState.isRecording && styles.recordButtonInnerActive,
                  ]}
                />
              </TouchableOpacity>
            )}
          </View>
        </CameraView>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  camera: {
    flex: 1,
  },
  messageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  messageText: {
    color: COLORS.text,
    fontSize: 16,
    textAlign: 'center',
  },
  errorText: {
    color: COLORS.error,
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '600',
  },
  recordingIndicator: {
    position: 'absolute',
    top: 20,
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  recordingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.error,
    marginRight: 8,
  },
  recordingText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },
  controlsOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 40,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  flipButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  flipButtonText: {
    color: COLORS.text,
    fontSize: 24,
  },
  recordButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: COLORS.text,
  },
  recordButtonActive: {
    backgroundColor: 'rgba(255, 0, 0, 0.3)',
  },
  recordButtonInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.error,
  },
  recordButtonInnerActive: {
    width: 30,
    height: 30,
    borderRadius: 4,
  },
});
