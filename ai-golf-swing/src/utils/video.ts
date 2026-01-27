import { readAsStringAsync, getInfoAsync, deleteAsync } from 'expo-file-system/legacy';

/**
 * Convert a video file to base64 string
 * @param uri - Local file URI of the video
 * @returns Base64 encoded string of the video
 */
export async function videoToBase64(uri: string): Promise<string> {
  try {
    const base64 = await readAsStringAsync(uri, {
      encoding: 'base64',
    });
    return base64;
  } catch (error) {
    throw new Error(
      `Failed to convert video to base64: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Get file info for a video
 * @param uri - Local file URI of the video
 * @returns File info including size
 */
export async function getVideoInfo(uri: string): Promise<{
  exists: boolean;
  size: number;
  uri: string;
}> {
  try {
    const info = await getInfoAsync(uri);

    if (!info.exists) {
      return {
        exists: false,
        size: 0,
        uri,
      };
    }

    return {
      exists: true,
      size: (info as { exists: true; size: number }).size || 0,
      uri: info.uri,
    };
  } catch (error) {
    throw new Error(
      `Failed to get video info: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Delete a video file
 * @param uri - Local file URI of the video
 */
export async function deleteVideo(uri: string): Promise<void> {
  try {
    const info = await getInfoAsync(uri);
    if (info.exists) {
      await deleteAsync(uri, { idempotent: true });
    }
  } catch (error) {
    // Silently ignore deletion errors
    console.warn('Failed to delete video:', error);
  }
}

/**
 * Determine MIME type from video URI
 * @param uri - Video file URI
 * @returns MIME type string
 */
export function getMimeTypeFromUri(uri: string): 'video/mp4' | 'video/webm' | 'video/quicktime' {
  const lowercaseUri = uri.toLowerCase();

  if (lowercaseUri.endsWith('.mov')) {
    return 'video/quicktime';
  }

  if (lowercaseUri.endsWith('.webm')) {
    return 'video/webm';
  }

  // Default to mp4
  return 'video/mp4';
}

/**
 * Calculate the approximate size of base64 data when decoded
 * @param base64Length - Length of the base64 string
 * @returns Approximate size in bytes
 */
export function estimateBase64DecodedSize(base64Length: number): number {
  return Math.round((base64Length * 3) / 4);
}

/**
 * Check if video size is within acceptable limits
 * @param uri - Local file URI of the video
 * @param maxSizeBytes - Maximum allowed size in bytes (default 20MB)
 * @returns Whether the video is within size limits
 */
export async function isVideoWithinSizeLimit(
  uri: string,
  maxSizeBytes: number = 20 * 1024 * 1024
): Promise<boolean> {
  const info = await getVideoInfo(uri);
  return info.exists && info.size <= maxSizeBytes;
}

/**
 * Video segment info for trimming
 */
export interface VideoSegment {
  startMs: number;
  endMs: number;
  durationMs: number;
}

/**
 * Calculate video segment based on swing detection timestamps
 * Adds padding before and after the detected swing
 *
 * @param swingStartMs - Timestamp when swing was detected to start
 * @param swingEndMs - Timestamp when swing was detected to end
 * @param recordingStartMs - Timestamp when recording started
 * @param paddingBeforeMs - Padding to add before swing (default 500ms)
 * @param paddingAfterMs - Padding to add after swing (default 500ms)
 * @returns Segment info for trimming
 */
export function calculateSwingSegment(
  swingStartMs: number,
  swingEndMs: number,
  recordingStartMs: number,
  paddingBeforeMs: number = 500,
  paddingAfterMs: number = 500
): VideoSegment {
  // Calculate relative timestamps from recording start
  const relativeSwingStart = swingStartMs - recordingStartMs;
  const relativeSwingEnd = swingEndMs - recordingStartMs;

  // Add padding, ensuring we don't go below 0
  const startMs = Math.max(0, relativeSwingStart - paddingBeforeMs);
  const endMs = relativeSwingEnd + paddingAfterMs;

  return {
    startMs,
    endMs,
    durationMs: endMs - startMs,
  };
}

// Note: Actual video trimming would require a native module like FFmpeg
// For MVP, we'll send the full video and let the server handle it
// or implement trimming using expo-av's capabilities if available
