import React, { useCallback, useRef, useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { CameraPreview, CameraPreviewRef } from '../components/CameraPreview';
import { StatusBadge } from '../components/StatusBadge';
import { FeedbackDisplay } from '../components/FeedbackDisplay';
import { SessionButton } from '../components/SessionButton';
import { SwingDetectedIndicator } from '../components/SwingDetectedIndicator';
import { useSession } from '../context/SessionContext';
import { useSwingAnalysis } from '../hooks/useSwingAnalysis';
import { useSwingDetection } from '../hooks/useSwingDetection';
import { RecordingResult } from '../hooks/useCamera';
import { COLORS } from '../constants';

export function MainScreen(): React.ReactElement {
  const {
    state,
    startSession,
    stopSession,
    startRecording,
    startDetecting,
    clearError,
    resetToReady,
  } = useSession();

  const { submitSwingForAnalysis } = useSwingAnalysis();
  const cameraRef = useRef<CameraPreviewRef>(null);
  const [showSwingDetected, setShowSwingDetected] = useState(false);

  // Handle swing start - triggered by swing detection
  const handleSwingStart = useCallback(() => {
    setShowSwingDetected(true);
    startRecording();

    // Start camera recording
    if (cameraRef.current?.isReady && !cameraRef.current?.isRecording) {
      cameraRef.current.startRecording();
    }
  }, [startRecording]);

  // Handle swing end - triggered by swing detection
  const handleSwingEnd = useCallback(() => {
    setShowSwingDetected(false);

    // Stop camera recording - this will trigger onRecordingComplete
    if (cameraRef.current?.isRecording) {
      cameraRef.current.stopRecording();
    }
  }, []);

  const {
    detectionState,
    startDetection,
    stopDetection,
    resetDetection,
  } = useSwingDetection(handleSwingStart, handleSwingEnd);

  // Handle recording complete - submit for analysis
  const handleRecordingComplete = useCallback(
    async (result: RecordingResult) => {
      setShowSwingDetected(false);
      await submitSwingForAnalysis(result);
    },
    [submitSwingForAnalysis]
  );

  // Start/stop swing detection based on session state
  useEffect(() => {
    if (state.isSessionActive && state.status === 'ready') {
      startDetection();
      startDetecting();
    } else if (!state.isSessionActive || state.status === 'feedback' || state.status === 'error') {
      stopDetection();
    }
  }, [state.isSessionActive, state.status, startDetection, stopDetection, startDetecting]);

  // Reset detection when returning to ready state
  useEffect(() => {
    if (state.status === 'ready' && detectionState === 'cooldown') {
      // Allow the cooldown to complete naturally
    }
  }, [state.status, detectionState]);

  // Handle session toggle
  const handleSessionToggle = useCallback(() => {
    if (state.isSessionActive) {
      stopSession();
      stopDetection();
    } else {
      startSession();
    }
  }, [state.isSessionActive, startSession, stopSession, stopDetection]);

  // Handle manual capture (fallback when auto-detection fails)
  const handleManualCapture = useCallback(() => {
    if (state.status === 'ready' || state.status === 'detecting') {
      setShowSwingDetected(true);
      startRecording();

      if (cameraRef.current?.isReady && !cameraRef.current?.isRecording) {
        cameraRef.current.startRecording();

        // Auto-stop after 8 seconds for manual capture
        setTimeout(() => {
          if (cameraRef.current?.isRecording) {
            cameraRef.current.stopRecording();
          }
        }, 8000);
      }
    }
  }, [state.status, startRecording]);

  // Handle retry on error
  const handleRetry = useCallback(() => {
    clearError();
    resetDetection();
  }, [clearError, resetDetection]);

  // Handle continue after feedback
  const handleContinue = useCallback(() => {
    resetToReady();
    resetDetection();
  }, [resetToReady, resetDetection]);

  // Render loading overlay
  const renderLoadingOverlay = () => {
    if (state.status !== 'analyzing') return null;

    return (
      <View style={styles.overlay}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Analyzing your swing...</Text>
          <Text style={styles.loadingSubtext}>This may take a few seconds</Text>
        </View>
      </View>
    );
  };

  // Render error overlay
  const renderErrorOverlay = () => {
    if (state.status !== 'error') return null;

    return (
      <View style={styles.overlay}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>!</Text>
          <Text style={styles.errorTitle}>Analysis Failed</Text>
          <Text style={styles.errorMessage}>{state.error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
            <Text style={styles.retryButtonText}>Tap to Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // Render feedback overlay
  const renderFeedbackOverlay = () => {
    console.log('[MainScreen] renderFeedbackOverlay called, status:', state.status, 'feedback:', state.currentFeedback);
    if (state.status !== 'feedback') return null;

    return (
      <View style={styles.feedbackOverlay}>
        <FeedbackDisplay feedback={state.currentFeedback} />
        <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
          <Text style={styles.continueButtonText}>Continue Practice</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // Determine if manual capture should be shown
  const showManualCapture =
    state.isSessionActive &&
    (state.status === 'ready' || state.status === 'detecting') &&
    !cameraRef.current?.isRecording;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      {/* Camera Preview */}
      <View style={styles.cameraContainer}>
        <CameraPreview
          ref={cameraRef}
          onRecordingComplete={handleRecordingComplete}
          isSessionActive={state.isSessionActive}
        />

        {/* Status Badge Overlay */}
        <View style={styles.statusOverlay}>
          <StatusBadge status={state.status} />
        </View>

        {/* Swing Detected Indicator */}
        <SwingDetectedIndicator
          visible={showSwingDetected || state.status === 'recording'}
          message={state.status === 'recording' ? 'Recording...' : 'Swing Detected!'}
        />

        {/* Manual Capture Button (fallback) */}
        {showManualCapture && (
          <View style={styles.captureOverlay}>
            <TouchableOpacity
              style={styles.captureButton}
              onPress={handleManualCapture}
            >
              <Text style={styles.captureButtonText}>Capture Swing</Text>
            </TouchableOpacity>
            <Text style={styles.captureHint}>
              Tap to manually capture, or swing to auto-detect
            </Text>
          </View>
        )}

        {/* Loading Overlay */}
        {renderLoadingOverlay()}

        {/* Error Overlay */}
        {renderErrorOverlay()}
      </View>

      {/* Bottom Section */}
      <View style={[styles.bottomSection, state.status === 'feedback' && styles.bottomSectionFeedback]}>
        {/* Feedback Display (when showing feedback) */}
        {state.status === 'feedback' ? (
          renderFeedbackOverlay()
        ) : (
          <>
            {/* Empty state or previous feedback hint */}
            <View style={styles.feedbackPlaceholder}>
              {state.swingCount > 0 ? (
                <Text style={styles.swingCountText}>
                  Swings analyzed: {state.swingCount}
                </Text>
              ) : (
                <Text style={styles.placeholderText}>
                  {state.isSessionActive
                    ? state.status === 'detecting'
                      ? 'Waiting for swing motion...'
                      : 'Tap "Capture Swing" or swing to auto-detect'
                    : 'Start a session to begin analyzing your swing'}
                </Text>
              )}
            </View>

            {/* Session Button */}
            <SessionButton
              isSessionActive={state.isSessionActive}
              onPress={handleSessionToggle}
              disabled={state.status === 'analyzing' || state.status === 'recording'}
            />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
  },
  statusOverlay: {
    position: 'absolute',
    top: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  captureOverlay: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  captureButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  captureButtonText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '600',
  },
  captureHint: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 32,
  },
  loadingText: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  loadingSubtext: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 8,
  },
  errorContainer: {
    alignItems: 'center',
    padding: 32,
    maxWidth: 300,
  },
  errorIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.error,
    color: COLORS.text,
    fontSize: 32,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 60,
    marginBottom: 16,
    overflow: 'hidden',
  },
  errorTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  errorMessage: {
    color: COLORS.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 24,
  },
  retryButtonText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '600',
  },
  bottomSection: {
    padding: 16,
    paddingBottom: 24,
  },
  bottomSectionFeedback: {
    flex: 1,
    maxHeight: '50%',
  },
  feedbackOverlay: {
    flex: 1,
  },
  feedbackPlaceholder: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    alignItems: 'center',
    minHeight: 80,
    justifyContent: 'center',
  },
  placeholderText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    textAlign: 'center',
  },
  swingCountText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  continueButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  continueButtonText: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '600',
  },
});
