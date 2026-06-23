// src/types/index.ts
// Definición de tipos e interfaces usadas en toda la aplicación FocusWear
// Incluye tipos para el temporizador, sesiones, configuración y navegación

// ─── Tipos de estado del temporizador ─────────────────────────────────────────

/**
 * Estado posible del temporizador
 * - idle: sin iniciar, esperando que el usuario comience
 * - running: conteo regresivo en curso
 * - paused: pausado por el usuario
 * - finished: ciclo completo terminado
 */
export type TimerStatus = 'idle' | 'running' | 'paused' | 'finished';

/**
 * Fase actual del ciclo Pomodoro
 * - focus: período de enfoque/trabajo
 * - shortBreak: descanso corto entre sesiones
 * - longBreak: descanso largo al completar todas las sesiones
 */
export type PomodoroPhase = 'focus' | 'shortBreak' | 'longBreak';

// ─── Interfaz de sesión de enfoque ────────────────────────────────────────────

/**
 * Representa una sesión de estudio/enfoque guardada en el historial
 * Se persiste en AsyncStorage como JSON
 */
export interface FocusSession {
  /** Identificador único de la sesión (generado con timestamp) */
  id: string;
  /** Fecha y hora de inicio en formato ISO 8601 */
  startTime: string;
  /** Fecha y hora de fin en formato ISO 8601 */
  endTime: string;
  /** Duración configurada en minutos (la que eligió el usuario) */
  plannedDuration: number;
  /** Duración real completada en segundos */
  actualDuration: number;
  /** Indica si la sesión fue completada al 100% */
  completed: boolean;
  /** Etiqueta o nombre descriptivo de la sesión */
  label: string;
}

// ─── Interfaz de configuración de la app ──────────────────────────────────────

/**
 * Configuración del usuario para FocusWear
 * Se persiste en AsyncStorage y se carga al iniciar la app
 */
export interface AppSettings {
  /** Duración del período de enfoque en minutos (1-120, default: 25) */
  focusDuration: number;
  /** Duración del descanso corto en minutos (1-30, default: 5) */
  shortBreakDuration: number;
  /** Duración del descanso largo en minutos (5-60, default: 15) */
  longBreakDuration: number;
  /** Activar vibración/feedback háptico al completar fases */
  hapticsEnabled: boolean;
  /** Activar sonido de notificación al completar fases */
  soundEnabled: boolean;
  /** Número de sesiones de enfoque por ciclo completo (1-10, default: 4) */
  sessionsPerCycle: number;
  /** Activar notificaciones push locales */
  notificationsEnabled: boolean;
}

// ─── Estado persistente del temporizador ──────────────────────────────────────

/**
 * Estado del temporizador que se guarda en AsyncStorage
 * Permite restaurar el timer al volver a la app o al reabrir
 * Usa timestamps reales para calcular el tiempo transcurrido
 */
export interface TimerState {
  /** Estado actual del temporizador */
  status: TimerStatus;
  /** Fase actual del ciclo Pomodoro */
  phase: PomodoroPhase;
  /** Número de sesión actual dentro del ciclo (1-indexed) */
  currentSession: number;
  /** Tiempo total de la fase actual en segundos */
  totalTime: number;
  /** Segundos restantes cuando se pausó (o al iniciar) */
  pausedTimeLeft: number;
  /**
   * Timestamp (Date.now()) de cuándo se inició/reanudó el conteo
   * null si está pausado o idle
   */
  runningStartTimestamp: number | null;
  /**
   * Timestamp absoluto (Date.now()) en que termina la fase actual.
   * Permite recuperar el timer en background sin depender de setInterval.
   */
  phaseEndTimestamp: number | null;
  /** Timestamp ISO de cuándo se inició la sesión de enfoque original */
  sessionStartTime: string | null;
  /** Tipo de descanso que eligió el usuario: 'short' o 'long' */
  breakChoice: 'short' | 'long';
}

// ─── Parámetros de navegación ─────────────────────────────────────────────────

/**
 * Parámetros de las rutas del stack raíz de navegación
 */
export type RootStackParamList = {
  MainTabs: undefined;
};

/**
 * Parámetros de las pestañas principales del tab navigator
 */
export type MainTabParamList = {
  Home: undefined;
  Timer: undefined;
  History: undefined;
  Stats: undefined;
  Settings: undefined;
};