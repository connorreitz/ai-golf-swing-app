import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
    },
    alias: {
      'expo-file-system': new URL('./src/__mocks__/expo-file-system.ts', import.meta.url).pathname,
      'expo-camera': new URL('./src/__mocks__/expo-camera.ts', import.meta.url).pathname,
      '@react-native-community/netinfo': new URL('./src/__mocks__/@react-native-community/netinfo.ts', import.meta.url).pathname,
    },
  },
});
