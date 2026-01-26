import NetInfo from '@react-native-community/netinfo';
import { FeedbackResponse, FeedbackPoint } from '../types';
import { API_CONFIG } from '../constants';

// Request payload for swing analysis
interface AnalyzeSwingRequest {
  videoBase64: string;
  mimeType?: 'video/mp4' | 'video/webm' | 'video/quicktime';
  sessionId?: string;
}

// API response types
interface ApiSuccessResponse {
  success: true;
  swingId: string;
  overallScore?: number;
  feedback: FeedbackPoint[];
  summary: string;
  analyzedAt: string;
}

interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: string;
  };
}

type ApiResponse = ApiSuccessResponse | ApiErrorResponse;

// Custom error class for API errors
export class ApiError extends Error {
  code: string;
  details?: string;

  constructor(code: string, message: string, details?: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.details = details;
  }
}

/**
 * Check if the device has network connectivity
 */
export async function checkNetworkConnectivity(): Promise<boolean> {
  try {
    const state = await NetInfo.fetch();
    return state.isConnected ?? false;
  } catch {
    // If we can't determine connectivity, assume we're connected and let the request fail naturally
    return true;
  }
}

/**
 * Sleep for a specified duration
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Calculate exponential backoff delay
 */
function getBackoffDelay(attempt: number, baseDelay: number = API_CONFIG.retryDelayMs): number {
  // Exponential backoff: baseDelay * 2^attempt with some jitter
  const exponentialDelay = baseDelay * Math.pow(2, attempt);
  const jitter = Math.random() * 0.3 * exponentialDelay; // Up to 30% jitter
  return Math.min(exponentialDelay + jitter, 10000); // Cap at 10 seconds
}

/**
 * Fetch with timeout support
 */
async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeout: number
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Determine if an error is retryable
 */
function isRetryableError(error: unknown): boolean {
  if (error instanceof ApiError) {
    // Don't retry validation errors or config errors
    const nonRetryableCodes = ['VALIDATION_ERROR', 'CONFIG_ERROR'];
    return !nonRetryableCodes.includes(error.code);
  }

  if (error instanceof Error) {
    // Retry on network errors and timeouts
    const retryableMessages = ['network', 'timeout', 'aborted', 'ECONNREFUSED', 'ETIMEDOUT'];
    return retryableMessages.some((msg) =>
      error.message.toLowerCase().includes(msg.toLowerCase())
    );
  }

  return false;
}

/**
 * Send video to server for swing analysis
 */
export async function analyzeSwing(
  videoBase64: string,
  mimeType: 'video/mp4' | 'video/webm' | 'video/quicktime' = 'video/mp4',
  sessionId?: string
): Promise<FeedbackResponse> {
  // Check network connectivity first
  const isConnected = await checkNetworkConnectivity();
  if (!isConnected) {
    throw new ApiError(
      'NO_NETWORK',
      'No internet connection. Please check your network and try again.'
    );
  }

  const request: AnalyzeSwingRequest = {
    videoBase64,
    mimeType,
    sessionId,
  };

  let lastError: Error | null = null;

  // Retry loop with exponential backoff
  for (let attempt = 0; attempt <= API_CONFIG.retryAttempts; attempt++) {
    try {
      // Add delay before retry (not on first attempt)
      if (attempt > 0) {
        const delay = getBackoffDelay(attempt - 1);
        await sleep(delay);
      }

      const response = await fetchWithTimeout(
        `${API_CONFIG.baseUrl}/api/analyze-swing`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(request),
        },
        API_CONFIG.timeout
      );

      const data: ApiResponse = await response.json();

      if (!data.success) {
        throw new ApiError(
          data.error.code,
          data.error.message,
          data.error.details
        );
      }

      // Transform API response to FeedbackResponse
      return {
        success: true,
        swingId: data.swingId,
        overallScore: data.overallScore,
        feedback: data.feedback,
        summary: data.summary,
        analyzedAt: new Date(data.analyzedAt),
      };
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      // Handle abort (timeout)
      if (error instanceof Error && error.name === 'AbortError') {
        lastError = new ApiError(
          'TIMEOUT',
          'Analysis took too long. Please try again with a shorter video.'
        );
      }

      // Don't retry if error is not retryable
      if (!isRetryableError(lastError)) {
        throw lastError;
      }

      // Log retry attempt (only in development)
      if (__DEV__) {
        console.log(`API retry attempt ${attempt + 1}/${API_CONFIG.retryAttempts + 1}`);
      }
    }
  }

  // All retries exhausted
  throw lastError || new ApiError('UNKNOWN', 'An unexpected error occurred');
}

/**
 * Health check for the server
 */
export async function checkServerHealth(): Promise<boolean> {
  try {
    const response = await fetchWithTimeout(
      `${API_CONFIG.baseUrl}/health`,
      { method: 'GET' },
      5000 // 5 second timeout for health check
    );
    const data = await response.json();
    return data.status === 'ok';
  } catch {
    return false;
  }
}
