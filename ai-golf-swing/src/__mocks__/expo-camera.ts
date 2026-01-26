// Mock for expo-camera
import React from 'react';

export const CameraView = React.forwardRef(function CameraView(
  _props: Record<string, unknown>,
  _ref: React.Ref<unknown>
) {
  return null;
});

export function useCameraPermissions() {
  return [
    { granted: true, canAskAgain: true },
    async () => ({ granted: true, canAskAgain: true }),
  ];
}

export type CameraType = 'front' | 'back';
