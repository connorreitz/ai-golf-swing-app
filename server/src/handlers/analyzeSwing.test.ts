import { describe, it, expect, vi, beforeEach } from 'vitest';
import { validateRequest, handleAnalyzeSwing } from './analyzeSwing';
import * as geminiService from '../services/gemini';

// Mock the gemini service
vi.mock('../services/gemini', () => ({
  analyzeSwingVideo: vi.fn(),
}));

// Mock the logger
vi.mock('../services/logger', () => ({
  logger: {
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

describe('validateRequest', () => {
  it('should return valid for a correct request', () => {
    const result = validateRequest({
      videoBase64: 'SGVsbG8gV29ybGQ=', // "Hello World" in base64
    });
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('should reject missing videoBase64', () => {
    const result = validateRequest({
      videoBase64: '',
    });
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Missing or invalid videoBase64');
  });

  it('should reject invalid base64 string', () => {
    const result = validateRequest({
      videoBase64: 'not-valid-base64!!!',
    });
    expect(result.valid).toBe(false);
    expect(result.error).toContain('not a valid base64 string');
  });

  it('should reject video that exceeds size limit', () => {
    // Create a base64 string that represents > 20MB when decoded
    // 20MB * 4/3 = ~26.67MB base64 string
    const largeBase64 = 'A'.repeat(28 * 1024 * 1024);
    const result = validateRequest({
      videoBase64: largeBase64,
    });
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Video too large');
  });

  it('should reject unsupported MIME type', () => {
    const result = validateRequest({
      videoBase64: 'SGVsbG8gV29ybGQ=',
      mimeType: 'video/avi' as 'video/mp4',
    });
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Unsupported mimeType');
  });

  it('should accept valid MIME types', () => {
    const mimeTypes: Array<'video/mp4' | 'video/webm' | 'video/quicktime'> = [
      'video/mp4',
      'video/webm',
      'video/quicktime',
    ];

    for (const mimeType of mimeTypes) {
      const result = validateRequest({
        videoBase64: 'SGVsbG8gV29ybGQ=',
        mimeType,
      });
      expect(result.valid).toBe(true);
    }
  });
});

describe('handleAnalyzeSwing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return validation error for invalid request', async () => {
    const result = await handleAnalyzeSwing({
      videoBase64: '',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.code).toBe('VALIDATION_ERROR');
    }
  });

  it('should return success with analysis result', async () => {
    const mockAnalysis = {
      overallScore: 7,
      feedback: [
        {
          category: 'grip' as const,
          message: 'Good grip pressure',
          severity: 'positive' as const,
        },
      ],
      summary: 'Nice swing overall!',
    };

    vi.mocked(geminiService.analyzeSwingVideo).mockResolvedValue(mockAnalysis);

    const result = await handleAnalyzeSwing({
      videoBase64: 'SGVsbG8gV29ybGQ=',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.overallScore).toBe(7);
      expect(result.feedback).toHaveLength(1);
      expect(result.summary).toBe('Nice swing overall!');
      expect(result.swingId).toBeDefined();
      expect(result.analyzedAt).toBeDefined();
    }
  });

  it('should handle Gemini API errors gracefully', async () => {
    vi.mocked(geminiService.analyzeSwingVideo).mockRejectedValue(
      new Error('API rate limit exceeded')
    );

    const result = await handleAnalyzeSwing({
      videoBase64: 'SGVsbG8gV29ybGQ=',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.code).toBe('RATE_LIMIT');
      expect(result.error.message).toContain('temporarily busy');
    }
  });

  it('should handle parse errors gracefully', async () => {
    vi.mocked(geminiService.analyzeSwingVideo).mockRejectedValue(
      new Error('Failed to parse Gemini response')
    );

    const result = await handleAnalyzeSwing({
      videoBase64: 'SGVsbG8gV29ybGQ=',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.code).toBe('PARSE_ERROR');
    }
  });
});
