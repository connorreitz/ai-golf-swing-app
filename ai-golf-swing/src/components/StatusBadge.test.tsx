import { describe, it, expect } from 'vitest';
import { STATUS_CONFIG } from '../constants';
import { AppStatus } from '../types';

describe('StatusBadge', () => {
  describe('STATUS_CONFIG', () => {
    const allStatuses: AppStatus[] = [
      'idle',
      'ready',
      'detecting',
      'recording',
      'analyzing',
      'feedback',
      'error',
    ];

    it('should have config for all status types', () => {
      allStatuses.forEach((status) => {
        expect(STATUS_CONFIG[status]).toBeDefined();
        expect(STATUS_CONFIG[status].label).toBeTruthy();
        expect(STATUS_CONFIG[status].color).toBeTruthy();
      });
    });

    it('should have unique labels for each status', () => {
      const labels = allStatuses.map((s) => STATUS_CONFIG[s].label);
      const uniqueLabels = new Set(labels);
      expect(uniqueLabels.size).toBe(labels.length);
    });

    it('should have valid hex color codes', () => {
      const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;
      allStatuses.forEach((status) => {
        expect(STATUS_CONFIG[status].color).toMatch(hexColorRegex);
      });
    });

    it('should have descriptive labels', () => {
      expect(STATUS_CONFIG.idle.label).toBe('Idle');
      expect(STATUS_CONFIG.ready.label).toBe('Ready');
      expect(STATUS_CONFIG.analyzing.label).toContain('Analyzing');
      expect(STATUS_CONFIG.error.label).toBe('Error');
    });
  });
});
