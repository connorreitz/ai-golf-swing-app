import React, { createContext, useContext, useReducer, useCallback, ReactNode } from 'react';
import { AppStatus, FeedbackResponse, FeedbackPoint } from '../types';

// Session state
interface SessionState {
  status: AppStatus;
  sessionId: string | null;
  swingCount: number;
  currentFeedback: FeedbackResponse | null;
  error: string | null;
  isSessionActive: boolean;
}

// Action types
type SessionAction =
  | { type: 'START_SESSION'; sessionId: string }
  | { type: 'STOP_SESSION' }
  | { type: 'SET_STATUS'; status: AppStatus }
  | { type: 'START_DETECTING' }
  | { type: 'START_RECORDING' }
  | { type: 'START_ANALYZING' }
  | { type: 'SET_FEEDBACK'; feedback: FeedbackResponse }
  | { type: 'SET_ERROR'; error: string }
  | { type: 'CLEAR_ERROR' }
  | { type: 'RESET_TO_READY' };

// Initial state
const initialState: SessionState = {
  status: 'idle',
  sessionId: null,
  swingCount: 0,
  currentFeedback: null,
  error: null,
  isSessionActive: false,
};

// Reducer implementing state machine:
// Idle → Ready → Detecting → Recording → Analyzing → Feedback → Ready
function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  console.log('[SessionReducer] Action:', action.type, 'Current status:', state.status);
  switch (action.type) {
    case 'START_SESSION':
      return {
        ...state,
        status: 'ready',
        sessionId: action.sessionId,
        swingCount: 0,
        currentFeedback: null,
        error: null,
        isSessionActive: true,
      };

    case 'STOP_SESSION':
      return {
        ...state,
        status: 'idle',
        isSessionActive: false,
        currentFeedback: null,
        error: null,
      };

    case 'SET_STATUS':
      return {
        ...state,
        status: action.status,
      };

    case 'START_DETECTING':
      if (state.status !== 'ready') return state;
      return {
        ...state,
        status: 'detecting',
        error: null,
      };

    case 'START_RECORDING':
      if (state.status !== 'detecting' && state.status !== 'ready') return state;
      return {
        ...state,
        status: 'recording',
      };

    case 'START_ANALYZING':
      if (state.status !== 'recording') return state;
      return {
        ...state,
        status: 'analyzing',
      };

    case 'SET_FEEDBACK':
      return {
        ...state,
        status: 'feedback',
        currentFeedback: action.feedback,
        swingCount: state.swingCount + 1,
        error: null,
      };

    case 'SET_ERROR':
      return {
        ...state,
        status: 'error',
        error: action.error,
      };

    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
        status: state.isSessionActive ? 'ready' : 'idle',
      };

    case 'RESET_TO_READY':
      if (!state.isSessionActive) return state;
      return {
        ...state,
        status: 'ready',
        error: null,
      };

    default:
      return state;
  }
}

// Context type
interface SessionContextType {
  state: SessionState;
  startSession: () => void;
  stopSession: () => void;
  startDetecting: () => void;
  startRecording: () => void;
  startAnalyzing: () => void;
  setFeedback: (feedback: FeedbackResponse) => void;
  setError: (error: string) => void;
  clearError: () => void;
  resetToReady: () => void;
}

const SessionContext = createContext<SessionContextType | null>(null);

// Provider component
interface SessionProviderProps {
  children: ReactNode;
}

export function SessionProvider({ children }: SessionProviderProps): React.ReactElement {
  const [state, dispatch] = useReducer(sessionReducer, initialState);

  const startSession = useCallback(() => {
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    dispatch({ type: 'START_SESSION', sessionId });
  }, []);

  const stopSession = useCallback(() => {
    dispatch({ type: 'STOP_SESSION' });
  }, []);

  const startDetecting = useCallback(() => {
    dispatch({ type: 'START_DETECTING' });
  }, []);

  const startRecording = useCallback(() => {
    dispatch({ type: 'START_RECORDING' });
  }, []);

  const startAnalyzing = useCallback(() => {
    dispatch({ type: 'START_ANALYZING' });
  }, []);

  const setFeedback = useCallback((feedback: FeedbackResponse) => {
    dispatch({ type: 'SET_FEEDBACK', feedback });
  }, []);

  const setError = useCallback((error: string) => {
    dispatch({ type: 'SET_ERROR', error });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const resetToReady = useCallback(() => {
    dispatch({ type: 'RESET_TO_READY' });
  }, []);

  const value: SessionContextType = {
    state,
    startSession,
    stopSession,
    startDetecting,
    startRecording,
    startAnalyzing,
    setFeedback,
    setError,
    clearError,
    resetToReady,
  };

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  );
}

// Hook to use session context
export function useSession(): SessionContextType {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
}
