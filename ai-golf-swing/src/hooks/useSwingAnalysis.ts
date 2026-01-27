import { useCallback } from 'react';
import { useSession } from '../context/SessionContext';
import { analyzeSwing, ApiError } from '../services/api';
import { videoToBase64, getMimeTypeFromUri, getVideoInfo } from '../utils/video';
import { RecordingResult } from './useCamera';

interface UseSwingAnalysisReturn {
  submitSwingForAnalysis: (recording: RecordingResult) => Promise<void>;
  isAnalyzing: boolean;
}

/**
 * Hook that connects swing recording completion to API submission
 * and updates session state based on the response
 */
export function useSwingAnalysis(): UseSwingAnalysisReturn {
  const {
    state,
    startAnalyzing,
    setFeedback,
    setError,
  } = useSession();

  const isAnalyzing = state.status === 'analyzing';

  const submitSwingForAnalysis = useCallback(async (recording: RecordingResult) => {
    // Transition to analyzing state
    console.log('[SwingAnalysis] Current status before startAnalyzing:', state.status);
    startAnalyzing();

    try {
      // Check video file info first
      const videoInfo = await getVideoInfo(recording.uri);
      console.log('[SwingAnalysis] Video info:', {
        uri: recording.uri,
        exists: videoInfo.exists,
        size: videoInfo.size,
        duration: recording.duration,
      });

      if (!videoInfo.exists) {
        throw new Error(`Video file does not exist at: ${recording.uri}`);
      }

      if (videoInfo.size === 0) {
        throw new Error('Video file is empty (0 bytes)');
      }

      // Convert video to base64
      const videoBase64 = await videoToBase64(recording.uri);
      const mimeType = getMimeTypeFromUri(recording.uri);
      console.log('[SwingAnalysis] Base64 length:', videoBase64.length);

      // Send to server for analysis
      const feedback = await analyzeSwing(
        videoBase64,
        mimeType,
        state.sessionId ?? undefined
      );

      // Update state with feedback
      console.log('[SwingAnalysis] Setting feedback:', JSON.stringify(feedback, null, 2));
      setFeedback(feedback);
    } catch (error) {
      // Handle error and update state
      console.error('[SwingAnalysis] Error:', error);
      let errorMessage = 'An unexpected error occurred while analyzing your swing.';

      if (error instanceof ApiError) {
        errorMessage = error.message;
      } else if (error instanceof Error) {
        // Check for specific error types
        if (error.message.includes('does not exist') || error.message.includes('empty')) {
          errorMessage = `Video file error: ${error.message}`;
        } else if (error.message.includes('base64')) {
          errorMessage = `Failed to process video: ${error.message}`;
        } else if (error.message.includes('network') || error.message.includes('fetch')) {
          errorMessage = 'Network error. Please check your connection and try again.';
        } else {
          errorMessage = error.message;
        }
      }

      setError(errorMessage);
    }
  }, [state.sessionId, startAnalyzing, setFeedback, setError]);

  return {
    submitSwingForAnalysis,
    isAnalyzing,
  };
}
