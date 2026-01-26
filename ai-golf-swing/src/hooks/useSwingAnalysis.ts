import { useCallback } from 'react';
import { useSession } from '../context/SessionContext';
import { analyzeSwing, ApiError } from '../services/api';
import { videoToBase64, getMimeTypeFromUri } from '../utils/video';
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
    startAnalyzing();

    try {
      // Convert video to base64
      const videoBase64 = await videoToBase64(recording.uri);
      const mimeType = getMimeTypeFromUri(recording.uri);

      // Send to server for analysis
      const feedback = await analyzeSwing(
        videoBase64,
        mimeType,
        state.sessionId ?? undefined
      );

      // Update state with feedback
      setFeedback(feedback);
    } catch (error) {
      // Handle error and update state
      let errorMessage = 'An unexpected error occurred while analyzing your swing.';

      if (error instanceof ApiError) {
        errorMessage = error.message;
      } else if (error instanceof Error) {
        // Check for specific error types
        if (error.message.includes('base64')) {
          errorMessage = 'Failed to process the video. Please try recording again.';
        } else if (error.message.includes('network') || error.message.includes('fetch')) {
          errorMessage = 'Network error. Please check your connection and try again.';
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
