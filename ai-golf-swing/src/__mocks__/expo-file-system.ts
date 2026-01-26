// Mock for expo-file-system
export async function readAsStringAsync(
  _uri: string,
  _options?: { encoding?: string }
): Promise<string> {
  return 'mockBase64String';
}

export async function getInfoAsync(
  uri: string,
  _options?: { size?: boolean }
): Promise<{ exists: boolean; uri: string; size?: number }> {
  return {
    exists: true,
    uri,
    size: 1024,
  };
}

export async function deleteAsync(
  _uri: string,
  _options?: { idempotent?: boolean }
): Promise<void> {
  return;
}
