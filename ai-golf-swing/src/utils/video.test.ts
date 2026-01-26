import { describe, it, expect } from 'vitest';
import {
  getMimeTypeFromUri,
  estimateBase64DecodedSize,
  calculateSwingSegment,
} from './video';

describe('getMimeTypeFromUri', () => {
  it('should return video/mp4 for .mp4 files', () => {
    expect(getMimeTypeFromUri('/path/to/video.mp4')).toBe('video/mp4');
    expect(getMimeTypeFromUri('/path/to/VIDEO.MP4')).toBe('video/mp4');
  });

  it('should return video/quicktime for .mov files', () => {
    expect(getMimeTypeFromUri('/path/to/video.mov')).toBe('video/quicktime');
    expect(getMimeTypeFromUri('/path/to/VIDEO.MOV')).toBe('video/quicktime');
  });

  it('should return video/webm for .webm files', () => {
    expect(getMimeTypeFromUri('/path/to/video.webm')).toBe('video/webm');
    expect(getMimeTypeFromUri('/path/to/VIDEO.WEBM')).toBe('video/webm');
  });

  it('should default to video/mp4 for unknown extensions', () => {
    expect(getMimeTypeFromUri('/path/to/video.avi')).toBe('video/mp4');
    expect(getMimeTypeFromUri('/path/to/video')).toBe('video/mp4');
  });
});

describe('estimateBase64DecodedSize', () => {
  it('should estimate decoded size correctly', () => {
    // Base64 encoding increases size by ~4/3
    // So decoding reduces by ~3/4
    const base64Length = 1000;
    const estimated = estimateBase64DecodedSize(base64Length);
    expect(estimated).toBe(750);
  });

  it('should return 0 for empty string', () => {
    expect(estimateBase64DecodedSize(0)).toBe(0);
  });

  it('should handle large sizes', () => {
    // 20MB base64 string
    const base64Length = 20 * 1024 * 1024;
    const estimated = estimateBase64DecodedSize(base64Length);
    expect(estimated).toBe(15 * 1024 * 1024);
  });
});

describe('calculateSwingSegment', () => {
  it('should calculate segment with default padding', () => {
    const recordingStart = 1000;
    const swingStart = 2000;
    const swingEnd = 4000;

    const segment = calculateSwingSegment(swingStart, swingEnd, recordingStart);

    // Swing relative to recording: 1000ms to 3000ms
    // With 500ms padding: 500ms to 3500ms
    expect(segment.startMs).toBe(500);
    expect(segment.endMs).toBe(3500);
    expect(segment.durationMs).toBe(3000);
  });

  it('should not go below 0 for start time', () => {
    const recordingStart = 1000;
    const swingStart = 1200; // Only 200ms after recording start
    const swingEnd = 2000;

    const segment = calculateSwingSegment(swingStart, swingEnd, recordingStart);

    // Swing relative: 200ms to 1000ms
    // With 500ms padding before: would be -300ms, clamped to 0
    expect(segment.startMs).toBe(0);
    expect(segment.endMs).toBe(1500);
    expect(segment.durationMs).toBe(1500);
  });

  it('should use custom padding values', () => {
    const recordingStart = 0;
    const swingStart = 1000;
    const swingEnd = 2000;

    const segment = calculateSwingSegment(
      swingStart,
      swingEnd,
      recordingStart,
      200, // 200ms before
      300  // 300ms after
    );

    expect(segment.startMs).toBe(800);
    expect(segment.endMs).toBe(2300);
    expect(segment.durationMs).toBe(1500);
  });

  it('should handle zero padding', () => {
    const recordingStart = 0;
    const swingStart = 1000;
    const swingEnd = 2000;

    const segment = calculateSwingSegment(swingStart, swingEnd, recordingStart, 0, 0);

    expect(segment.startMs).toBe(1000);
    expect(segment.endMs).toBe(2000);
    expect(segment.durationMs).toBe(1000);
  });

  it('should handle swing starting at recording start', () => {
    const recordingStart = 1000;
    const swingStart = 1000;
    const swingEnd = 2000;

    const segment = calculateSwingSegment(swingStart, swingEnd, recordingStart);

    // Swing relative: 0ms to 1000ms
    // With 500ms padding: start clamped to 0, end at 1500ms
    expect(segment.startMs).toBe(0);
    expect(segment.endMs).toBe(1500);
    expect(segment.durationMs).toBe(1500);
  });
});
