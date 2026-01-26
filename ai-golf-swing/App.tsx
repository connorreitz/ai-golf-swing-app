import React from 'react';
import { SessionProvider } from './src/context/SessionContext';
import { MainScreen } from './src/screens/MainScreen';

export default function App() {
  return (
    <SessionProvider>
      <MainScreen />
    </SessionProvider>
  );
}
