import { describe, it, expect } from 'vitest';
import { FeedbackPoint, FeedbackResponse } from '../types';

describe('FeedbackDisplay', () => {
  describe('FeedbackPoint structure', () => {
    it('should support all category types', () => {
      const categories: FeedbackPoint['category'][] = [
        'grip',
        'stance',
        'backswing',
        'downswing',
        'impact',
        'follow-through',
        'general',
      ];

      categories.forEach((category) => {
        const point: FeedbackPoint = {
          category,
          message: 'Test message',
          severity: 'positive',
        };
        expect(point.category).toBe(category);
      });
    });

    it('should support all severity types', () => {
      const severities: FeedbackPoint['severity'][] = [
        'positive',
        'suggestion',
        'correction',
      ];

      severities.forEach((severity) => {
        const point: FeedbackPoint = {
          category: 'grip',
          message: 'Test message',
          severity,
        };
        expect(point.severity).toBe(severity);
      });
    });
  });

  describe('FeedbackResponse structure', () => {
    it('should create valid feedback response with all fields', () => {
      const response: FeedbackResponse = {
        success: true,
        swingId: 'swing-123',
        overallScore: 7,
        feedback: [
          { category: 'grip', message: 'Good grip', severity: 'positive' },
          { category: 'stance', message: 'Widen stance', severity: 'suggestion' },
        ],
        summary: 'Good overall swing with room for improvement.',
        analyzedAt: new Date(),
      };

      expect(response.success).toBe(true);
      expect(response.swingId).toBe('swing-123');
      expect(response.overallScore).toBe(7);
      expect(response.feedback).toHaveLength(2);
      expect(response.summary).toBeTruthy();
    });

    it('should allow feedback response without overallScore', () => {
      const response: FeedbackResponse = {
        success: true,
        swingId: 'swing-456',
        feedback: [],
        summary: 'Quick analysis.',
        analyzedAt: new Date(),
      };

      expect(response.overallScore).toBeUndefined();
    });

    it('should allow empty feedback array', () => {
      const response: FeedbackResponse = {
        success: true,
        swingId: 'swing-789',
        feedback: [],
        summary: 'No specific feedback.',
        analyzedAt: new Date(),
      };

      expect(response.feedback).toHaveLength(0);
    });
  });
});
