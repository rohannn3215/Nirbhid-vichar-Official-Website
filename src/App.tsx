import { useState, useCallback } from 'react';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Router } from './router/Router';
import { SplashLoader } from './components/SplashLoader';

export default function App() {
  const [splashDone, setSplashDone] = useState(false);
  const handleSplashComplete = useCallback(() => setSplashDone(true), []);

  return (
    <ThemeProvider>
      <AuthProvider>
        {!splashDone && <SplashLoader onComplete={handleSplashComplete} />}
        <div style={{ opacity: splashDone ? 1 : 0, transition: 'opacity 0.5s ease' }}>
          <Router />
        </div>
      </AuthProvider>
    </ThemeProvider>
  );
}
