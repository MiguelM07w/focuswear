// src/context/TimerContext.tsx
// Proveedor global del temporizador — mantiene el motor activo en toda la app.

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from 'react';
import {
  pomodoroTimer,
  PomodoroTimerSnapshot,
} from '../services/pomodoroTimer';

interface TimerContextValue extends PomodoroTimerSnapshot {
  setBreakChoice: (choice: 'short' | 'long') => void;
  startSession: () => Promise<{ ok: true } | { ok: false; message: string }>;
  pauseSession: () => Promise<void>;
  resumeSession: () => Promise<void>;
  resetTimer: () => Promise<void>;
  refreshSettings: () => Promise<void>;
  syncFromBackground: () => void;
  finishSession: () => { ok: true; elapsed: number } | { ok: false; reason: 'too_short' | 'idle' };
  saveAndReset: (elapsed: number) => Promise<void>;
}

const TimerContext = createContext<TimerContextValue | null>(null);

export function TimerProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore(
    (listener) => pomodoroTimer.subscribe(listener),
    () => pomodoroTimer.getSnapshot(),
    () => pomodoroTimer.getSnapshot()
  );

  useEffect(() => {
    void pomodoroTimer.initialize();
  }, []);

  const value = useMemo<TimerContextValue>(
    () => ({
      ...snapshot,
      setBreakChoice: (choice) => pomodoroTimer.setBreakChoice(choice),
      startSession: () => pomodoroTimer.startSession(),
      pauseSession: () => pomodoroTimer.pauseSession(),
      resumeSession: () => pomodoroTimer.resumeSession(),
      resetTimer: () => pomodoroTimer.resetTimer(),
      refreshSettings: () => pomodoroTimer.refreshSettings(),
      syncFromBackground: () => pomodoroTimer.syncFromBackground(),
      finishSession: () => pomodoroTimer.finishSession(),
      saveAndReset: (elapsed) => pomodoroTimer.saveAndReset(elapsed),
    }),
    [snapshot]
  );

  return (
    <TimerContext.Provider value={value}>{children}</TimerContext.Provider>
  );
}

export function useTimer(): TimerContextValue {
  const context = useContext(TimerContext);
  if (!context) {
    throw new Error('useTimer debe usarse dentro de TimerProvider');
  }
  return context;
}
