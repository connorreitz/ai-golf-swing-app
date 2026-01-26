import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ApiError } from './api';

// Note: Full integration tests for analyzeSwing require more complex mocking
// due to the interaction between NetInfo and fetch. These tests focus on
// the ApiError class and can be extended with proper test infrastructure.

describe('ApiError', () => {
  it('should create an ApiError with all properties', () => {
    const error = new ApiError('TEST_CODE', 'Test message', 'Test details');

    expect(error.code).toBe('TEST_CODE');
    expect(error.message).toBe('Test message');
    expect(error.details).toBe('Test details');
    expect(error.name).toBe('ApiError');
  });

  it('should create an ApiError without details', () => {
    const error = new ApiError('TEST_CODE', 'Test message');

    expect(error.code).toBe('TEST_CODE');
    expect(error.message).toBe('Test message');
    expect(error.details).toBeUndefined();
  });

  it('should be an instance of Error', () => {
    const error = new ApiError('CODE', 'message');
    expect(error).toBeInstanceOf(Error);
  });
});

describe('ApiError', () => {
  it('should create an ApiError with all properties', () => {
    const error = new ApiError('TEST_CODE', 'Test message', 'Test details');

    expect(error.code).toBe('TEST_CODE');
    expect(error.message).toBe('Test message');
    expect(error.details).toBe('Test details');
    expect(error.name).toBe('ApiError');
  });

  it('should create an ApiError without details', () => {
    const error = new ApiError('TEST_CODE', 'Test message');

    expect(error.code).toBe('TEST_CODE');
    expect(error.message).toBe('Test message');
    expect(error.details).toBeUndefined();
  });
});
