import React, { useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { CameraPreview } from '../components/CameraPreview';
import { StatusBadge } from '../components/StatusBadge';
import { FeedbackDisplay } from '../components/FeedbackDisplay';
import { SessionButton } from '../components/SessionButton';
import { useSession } from '../context/SessionContext';
import { useSwingAnalysis } from '../hooks/useSwingAnalysis';
import { RecordingResult } from '../hooks/useCamera';
import { COLORS } from '../constants';

export function MainScreen(): React.ReactElement {
  const {
    state,
    startSession,
    stopSession,
    startRecording,
    clearError,
    resetToReady,
  } = useSession();

  const { submitSwingForAnalysis } = useSwingAnalysis();

  // Handle recording complete - submit for analysis
  const handleRecordingComplete = useCallback(
    async (result: RecordingResult) => {
      await submitSwingForAnalysis(result);
    },
    [submitSwingForAnalysis]
  );

  // Handle session toggle
  const handleSessionToggle = useCallback(() => {
    if (state.isSessionActive) {
      stopSession();
    } else {
      startSession();
    }
  }, [state.isSessionActive, startSession, stopSession]);

  // Handle manual capture (for testing without swing detection)
  const handleManualCapture = useCallback(() => {
    if (state.status === 'ready') {
      startRecording();
    }
  }, [state.status, startRecording]);

  // Handle retry on error
  const handleRetry = useCallback(() => {
    clearError();
  }, [clearError]);

  // Handle continue after feedback
  const handleContinue = useCallback(() => {
    resetToReady();
  }, [resetToReady]);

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

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      {/* Camera Preview */}
      <View style={styles.cameraContainer}>
        <CameraPreview
          onRecordingComplete={handleRecordingComplete}
          isSessionActive={state.isSessionActive}
        />

        {/* Status Badge Overlay */}
        <View style={styles.statusOverlay}>
          <StatusBadge status={state.status} />
        </View>

        {/* Manual Capture Button (for testing) */}
        {state.isSessionActive && state.status === 'ready' && (
          <View style={styles.captureOverlay}>
            <TouchableOpacity
              style={styles.captureButton}
              onPress={handleManualCapture}
            >
              <Text style={styles.captureButtonText}>Capture Swing</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Loading Overlay */}
        {renderLoadingOverlay()}

        {/* Error Overlay */}
        {renderErrorOverlay()}
      </View>

      {/* Bottom Section */}
      <View style={styles.bottomSection}>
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
                    ? 'Tap "Capture Swing" or wait for auto-detection'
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
