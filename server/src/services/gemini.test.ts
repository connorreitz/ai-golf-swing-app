import { describe, it, expect } from 'vitest';
import { parseGeminiResponse } from './gemini';

describe('parseGeminiResponse', () => {
  it('should parse valid JSON response', () => {
    const validResponse = JSON.stringify({
      overallScore: 7,
      feedback: [
        {
          category: 'grip',
          message: 'Good grip pressure throughout the swing',
          severity: 'positive',
        },
        {
          category: 'backswing',
          message: 'Consider a fuller shoulder turn',
          severity: 'suggestion',
        },
      ],
      summary: 'Solid swing with good fundamentals. Focus on shoulder rotation.',
    });

    const result = parseGeminiResponse(validResponse);

    expect(result.overallScore).toBe(7);
    expect(result.feedback).toHaveLength(2);
    expect(result.feedback[0].category).toBe('grip');
    expect(result.feedback[0].severity).toBe('positive');
    expect(result.summary).toContain('Solid swing');
  });

  it('should handle response wrapped in markdown code blocks', () => {
    const wrappedResponse = '```json\n' + JSON.stringify({
      overallScore: 8,
      feedback: [
        {
          category: 'stance',
          message: 'Great balance',
          severity: 'positive',
        },
      ],
      summary: 'Excellent form!',
    }) + '\n```';

    const result = parseGeminiResponse(wrappedResponse);

    expect(result.overallScore).toBe(8);
    expect(result.feedback).toHaveLength(1);
  });

  it('should handle response wrapped in plain code blocks', () => {
    const wrappedResponse = '```\n' + JSON.stringify({
      overallScore: 6,
      feedback: [
        {
          category: 'impact',
          message: 'Work on hand position',
          severity: 'correction',
        },
      ],
      summary: 'Room for improvement at impact.',
    }) + '\n```';

    const result = parseGeminiResponse(wrappedResponse);

    expect(result.overallScore).toBe(6);
  });

  it('should reject invalid overallScore (too low)', () => {
    const invalidResponse = JSON.stringify({
      overallScore: 0,
      feedback: [],
      summary: 'Test',
    });

    expect(() => parseGeminiResponse(invalidResponse)).toThrow('Invalid overallScore');
  });

  it('should reject invalid overallScore (too high)', () => {
    const invalidResponse = JSON.stringify({
      overallScore: 11,
      feedback: [],
      summary: 'Test',
    });

    expect(() => parseGeminiResponse(invalidResponse)).toThrow('Invalid overallScore');
  });

  it('should reject invalid category', () => {
    const invalidResponse = JSON.stringify({
      overallScore: 5,
      feedback: [
        {
          category: 'invalid_category',
          message: 'Test',
          severity: 'positive',
        },
      ],
      summary: 'Test',
    });

    expect(() => parseGeminiResponse(invalidResponse)).toThrow('Invalid category');
  });

  it('should reject invalid severity', () => {
    const invalidResponse = JSON.stringify({
      overallScore: 5,
      feedback: [
        {
          category: 'grip',
          message: 'Test',
          severity: 'invalid_severity',
        },
      ],
      summary: 'Test',
    });

    expect(() => parseGeminiResponse(invalidResponse)).toThrow('Invalid severity');
  });

  it('should reject empty summary', () => {
    const invalidResponse = JSON.stringify({
      overallScore: 5,
      feedback: [],
      summary: '',
    });

    expect(() => parseGeminiResponse(invalidResponse)).toThrow('Invalid summary');
  });

  it('should reject non-array feedback', () => {
    const invalidResponse = JSON.stringify({
      overallScore: 5,
      feedback: 'not an array',
      summary: 'Test',
    });

    expect(() => parseGeminiResponse(invalidResponse)).toThrow('Invalid feedback');
  });

  it('should reject invalid JSON', () => {
    expect(() => parseGeminiResponse('not valid json')).toThrow('Failed to parse');
  });

  it('should validate all valid categories', () => {
    const categories = ['grip', 'stance', 'backswing', 'downswing', 'impact', 'follow-through', 'general'];

    for (const category of categories) {
      const response = JSON.stringify({
        overallScore: 5,
        feedback: [
          {
            category,
            message: 'Test message',
            severity: 'positive',
          },
        ],
        summary: 'Test summary',
      });

      const result = parseGeminiResponse(response);
      expect(result.feedback[0].category).toBe(category);
    }
  });

  it('should validate all valid severities', () => {
    const severities = ['positive', 'suggestion', 'correction'];

    for (const severity of severities) {
      const response = JSON.stringify({
        overallScore: 5,
        feedback: [
          {
            category: 'grip',
            message: 'Test message',
            severity,
          },
        ],
        summary: 'Test summary',
      });

      const result = parseGeminiResponse(response);
      expect(result.feedback[0].severity).toBe(severity);
    }
  });
});
