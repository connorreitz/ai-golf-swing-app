import { AnalyzeSwingRequest, AnalyzeSwingResponse, ErrorResponse, ValidationResult } from '../types';
import { analyzeSwingVideo } from '../services/gemini';
import { logger } from '../services/logger';
import { randomUUID } from 'crypto';

// Maximum video size: 20MB (Gemini supports up to 20MB inline)
const MAX_VIDEO_SIZE_BYTES = 20 * 1024 * 1024;

// Supported MIME types
const SUPPORTED_MIME_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];

export function validateRequest(request: AnalyzeSwingRequest): ValidationResult {
  // Check if videoBase64 is provided
  if (!request.videoBase64 || typeof request.videoBase64 !== 'string') {
    return {
      valid: false,
      error: 'Missing or invalid videoBase64: must be a non-empty string',
    };
  }

  // Check if the string is valid base64
  const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/;
  if (!base64Regex.test(request.videoBase64)) {
    return {
      valid: false,
      error: 'Invalid videoBase64: not a valid base64 string',
    };
  }

  // Estimate decoded size (base64 is ~4/3 the size of binary)
  const estimatedSize = Math.round((request.videoBase64.length * 3) / 4);
  if (estimatedSize > MAX_VIDEO_SIZE_BYTES) {
    return {
      valid: false,
      error: `Video too large: ${Math.round(estimatedSize / 1024 / 1024)}MB exceeds maximum of 20MB`,
    };
  }

  // Check MIME type if provided
  if (request.mimeType && !SUPPORTED_MIME_TYPES.includes(request.mimeType)) {
    return {
      valid: false,
      error: `Unsupported mimeType: ${request.mimeType}. Supported types: ${SUPPORTED_MIME_TYPES.join(', ')}`,
    };
  }

  return { valid: true };
}

export async function handleAnalyzeSwing(
  request: AnalyzeSwingRequest
): Promise<AnalyzeSwingResponse | ErrorResponse> {
  const swingId = randomUUID();
  const startTime = Date.now();

  // Validate the request
  const validation = validateRequest(request);
  if (!validation.valid) {
    logger.warn('Request validation failed', { swingId, error: validation.error });
    return {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: validation.error!,
      },
    };
  }

  logger.info('Received swing analysis request', {
    swingId,
    sessionId: request.sessionId,
    mimeType: request.mimeType || 'video/mp4',
    videoSizeEstimate: Math.round((request.videoBase64.length * 3) / 4),
  });

  try {
    // Call Gemini to analyze the video
    const analysisResult = await analyzeSwingVideo(
      request.videoBase64,
      request.mimeType || 'video/mp4'
    );

    const duration = Date.now() - startTime;
    logger.info('Swing analysis completed', {
      swingId,
      duration,
      overallScore: analysisResult.overallScore,
      feedbackCount: analysisResult.feedback.length,
    });

    return {
      success: true,
      swingId,
      overallScore: analysisResult.overallScore,
      feedback: analysisResult.feedback,
      summary: analysisResult.summary,
      analyzedAt: new Date().toISOString(),
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error('Swing analysis failed', {
      swingId,
      duration,
      error: errorMessage,
    });

    // Determine error type and provide user-friendly message
    let userMessage = 'An unexpected error occurred while analyzing your swing.';
    let errorCode = 'ANALYSIS_ERROR';

    if (errorMessage.includes('API key')) {
      userMessage = 'Server configuration error. Please try again later.';
      errorCode = 'CONFIG_ERROR';
    } else if (errorMessage.includes('quota') || errorMessage.includes('rate limit')) {
      userMessage = 'Service is temporarily busy. Please try again in a few moments.';
      errorCode = 'RATE_LIMIT';
    } else if (errorMessage.includes('parse')) {
      userMessage = 'Unable to analyze the video. Please ensure the video clearly shows your golf swing.';
      errorCode = 'PARSE_ERROR';
    } else if (errorMessage.includes('timeout')) {
      userMessage = 'Analysis took too long. Please try with a shorter video.';
      errorCode = 'TIMEOUT';
    }

    return {
      success: false,
      error: {
        code: errorCode,
        message: userMessage,
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined,
      },
    };
  }
}

// Mock feedback responses for testing without Gemini API
const MOCK_FEEDBACK_RESPONSES = [
  {
    overallScore: 7,
    feedback: [
      { category: 'grip' as const, message: 'Good neutral grip with proper V formation pointing toward your right shoulder.', severity: 'positive' as const },
      { category: 'stance' as const, message: 'Consider widening your stance slightly for better balance during the swing.', severity: 'suggestion' as const },
      { category: 'backswing' as const, message: 'Nice shoulder turn reaching about 90 degrees. Good club position at the top.', severity: 'positive' as const },
      { category: 'downswing' as const, message: 'Try initiating the downswing with your hips rather than your arms for more power.', severity: 'correction' as const },
      { category: 'follow-through' as const, message: 'Good extension through the ball with balanced finish position.', severity: 'positive' as const },
    ],
    summary: 'Solid swing with good fundamentals. Focus on hip rotation in the downswing to generate more power and consistency.',
  },
  {
    overallScore: 6,
    feedback: [
      { category: 'grip' as const, message: 'Grip pressure appears too tight. Try relaxing your hands for better club feel.', severity: 'correction' as const },
      { category: 'stance' as const, message: 'Good ball position for this club selection.', severity: 'positive' as const },
      { category: 'backswing' as const, message: 'Club is crossing the line at the top. Try keeping it more parallel to target line.', severity: 'suggestion' as const },
      { category: 'impact' as const, message: 'Hands are ahead of the ball at impact - excellent compression!', severity: 'positive' as const },
      { category: 'general' as const, message: 'Maintain your spine angle throughout the swing for more consistent contact.', severity: 'suggestion' as const },
    ],
    summary: 'Good impact position but some setup issues to address. Work on grip pressure and backswing plane for improvement.',
  },
  {
    overallScore: 8,
    feedback: [
      { category: 'grip' as const, message: 'Excellent grip with proper pressure - light but secure.', severity: 'positive' as const },
      { category: 'stance' as const, message: 'Athletic setup with good knee flex and balanced weight distribution.', severity: 'positive' as const },
      { category: 'backswing' as const, message: 'Great tempo on the takeaway. Consider a slightly fuller shoulder turn.', severity: 'suggestion' as const },
      { category: 'downswing' as const, message: 'Nice lag retention through the hitting zone.', severity: 'positive' as const },
      { category: 'follow-through' as const, message: 'Balanced finish with weight fully transferred to front foot.', severity: 'positive' as const },
    ],
    summary: 'Excellent swing mechanics overall! Minor adjustment to shoulder turn could add distance. Keep up the great work.',
  },
];

/**
 * Mock handler for testing without Gemini API
 * Returns realistic-looking feedback with a small delay to simulate API call
 */
export async function handleMockAnalyzeSwing(
  request: AnalyzeSwingRequest
): Promise<AnalyzeSwingResponse | ErrorResponse> {
  const swingId = randomUUID();

  logger.info('MOCK: Received swing analysis request', {
    swingId,
    sessionId: request.sessionId,
    mimeType: request.mimeType || 'video/mp4',
  });

  // Validate the request (still do validation in mock mode)
  const validation = validateRequest(request);
  if (!validation.valid) {
    logger.warn('MOCK: Request validation failed', { swingId, error: validation.error });
    return {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: validation.error!,
      },
    };
  }

  // Simulate API delay (1-3 seconds)
  const delay = 1000 + Math.random() * 2000;
  await new Promise((resolve) => setTimeout(resolve, delay));

  // Pick a random mock response
  const mockResponse = MOCK_FEEDBACK_RESPONSES[Math.floor(Math.random() * MOCK_FEEDBACK_RESPONSES.length)];

  logger.info('MOCK: Swing analysis completed', {
    swingId,
    delay: Math.round(delay),
    overallScore: mockResponse.overallScore,
  });

  return {
    success: true,
    swingId,
    overallScore: mockResponse.overallScore,
    feedback: mockResponse.feedback,
    summary: mockResponse.summary,
    analyzedAt: new Date().toISOString(),
  };
}
