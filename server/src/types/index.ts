// Request types
export interface AnalyzeSwingRequest {
  videoBase64: string;
  mimeType?: 'video/mp4' | 'video/webm' | 'video/quicktime';
  sessionId?: string;
}

// Individual feedback point
export interface FeedbackPoint {
  category: 'grip' | 'stance' | 'backswing' | 'downswing' | 'impact' | 'follow-through' | 'general';
  message: string;
  severity: 'positive' | 'suggestion' | 'correction';
}

// Response types
export interface AnalyzeSwingResponse {
  success: boolean;
  swingId: string;
  overallScore?: number;
  feedback: FeedbackPoint[];
  summary: string;
  analyzedAt: string;
}

export interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: string;
  };
}

// Gemini API related types
export interface GeminiAnalysisResult {
  overallScore: number;
  feedback: FeedbackPoint[];
  summary: string;
}

// Validation result
export interface ValidationResult {
  valid: boolean;
  error?: string;
}

// Logger types
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  data?: Record<string, unknown>;
}
