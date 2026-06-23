// src/storage/storage.ts
// Módulo de almacenamiento local con AsyncStorage
// Maneja todas las operaciones de lectura/escritura de datos de FocusWear
// Incluye: sesiones, configuración, estadísticas y estado del temporizador

import AsyncStorage from '@react-native-async-storage/async-storage';
import { FocusSession, AppSettings, TimerState } from '../types';

// ─── Claves de almacenamiento ──────────────────────────────────────────────────
// Cada clave usa un prefijo '@focuswear_' para evitar colisiones
const KEYS = {
  SESSIONS: '@focuswear_sessions',     // Historial de sesiones completadas
  SETTINGS: '@focuswear_settings',     // Configuración del usuario
  TIMER_STATE: '@focuswear_timer',     // Estado persistente del temporizador
};

// ─── Configuración por defecto ─────────────────────────────────────────────────

/**
 * Configuración inicial que se usa cuando el usuario no ha personalizado nada
 * Incluye los valores clásicos del método Pomodoro (25/5/15)
 */
export const DEFAULT_SETTINGS: AppSettings = {
  focusDuration: 25,           // 25 minutos de enfoque
  shortBreakDuration: 5,       // 5 minutos de descanso corto
  longBreakDuration: 15,       // 15 minutos de descanso largo
  hapticsEnabled: true,        // Vibración activada
  soundEnabled: true,          // Sonido activado
  sessionsPerCycle: 4,         // 4 sesiones por ciclo completo
  notificationsEnabled: true,  // Notificaciones activadas
};

// ─── Funciones de SESIONES ────────────────────────────────────────────────────

/**
 * Obtiene todas las sesiones guardadas del almacenamiento local
 * Las sesiones están ordenadas por fecha de inicio (más reciente primero)
 * @returns Array de sesiones o array vacío si no hay datos
 */
export async function getSessions(): Promise<FocusSession[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SESSIONS);

    // Si no hay datos guardados, retorna array vacío
    if (!raw) return [];

    // Parsea el JSON y retorna las sesiones
    const sessions: FocusSession[] = JSON.parse(raw);
    return sessions;
  } catch (error) {
    // Error al leer: puede ser JSON corrupto o fallo de almacenamiento
    console.error('[Storage] Error al obtener sesiones:', error);
    return [];
  }
}

/**
 * Guarda una nueva sesión en el almacenamiento local
 * La sesión se agrega al inicio del array (más reciente primero)
 * @param session - Sesión a guardar
 * @returns true si se guardó correctamente, false si hubo error
 */
export async function saveSession(session: FocusSession): Promise<boolean> {
  try {
    // Validación básica antes de guardar
    if (!session.id || !session.startTime) {
      throw new Error('Sesión inválida: faltan campos requeridos');
    }

    // Obtiene sesiones existentes
    const existing = await getSessions();

    // Agrega la nueva sesión al inicio del array (más reciente primero)
    const updated = [session, ...existing];

    // Serializa y guarda
    await AsyncStorage.setItem(KEYS.SESSIONS, JSON.stringify(updated));
    console.log('[Storage] Sesión guardada correctamente:', session.id);
    return true;
  } catch (error) {
    console.error('[Storage] Error al guardar sesión:', error);
    return false;
  }
}

/**
 * Elimina todas las sesiones guardadas
 * Útil para la función "Borrar todo" del historial
 * @returns true si se eliminaron correctamente
 */
export async function clearSessions(): Promise<boolean> {
  try {
    await AsyncStorage.removeItem(KEYS.SESSIONS);
    console.log('[Storage] Historial borrado correctamente');
    return true;
  } catch (error) {
    console.error('[Storage] Error al borrar historial:', error);
    return false;
  }
}

/**
 * Elimina una sesión específica por su ID
 * @param id - ID de la sesión a eliminar
 * @returns true si se eliminó correctamente
 */
export async function deleteSession(id: string): Promise<boolean> {
  try {
    const existing = await getSessions();
    // Filtra la sesión a eliminar
    const filtered = existing.filter((s) => s.id !== id);
    await AsyncStorage.setItem(KEYS.SESSIONS, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('[Storage] Error al eliminar sesión:', error);
    return false;
  }
}

// ─── Funciones de CONFIGURACIÓN ───────────────────────────────────────────────

/**
 * Obtiene la configuración guardada del usuario
 * Si no existe configuración guardada, retorna los valores por defecto
 * @returns Configuración del usuario con todos los campos garantizados
 */
export async function getSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;

    const settings: AppSettings = JSON.parse(raw);

    // Merge con defaults para garantizar que campos nuevos tengan valor
    // Esto previene errores cuando se agregan nuevos campos a AppSettings
    return {
      ...DEFAULT_SETTINGS,
      ...settings,
    };
  } catch (error) {
    console.error('[Storage] Error al obtener configuración:', error);
    // En caso de error, retorna la configuración por defecto
    return DEFAULT_SETTINGS;
  }
}

/**
 * Guarda la configuración del usuario
 * Valida los valores antes de guardar para prevenir datos inválidos
 * @param settings - Configuración a guardar
 * @returns true si se guardó correctamente
 */
export async function saveSettings(settings: AppSettings): Promise<boolean> {
  try {
    // Validaciones de configuración
    if (settings.focusDuration < 1 || settings.focusDuration > 120) {
      throw new Error('Duración de enfoque inválida (debe ser entre 1 y 120 minutos)');
    }
    if (settings.shortBreakDuration < 1 || settings.shortBreakDuration > 30) {
      throw new Error('Duración de descanso corto inválida');
    }
    if (settings.longBreakDuration < 5 || settings.longBreakDuration > 60) {
      throw new Error('Duración de descanso largo inválida');
    }
    if (settings.sessionsPerCycle < 1 || settings.sessionsPerCycle > 10) {
      throw new Error('Sesiones por ciclo inválidas (debe ser entre 1 y 10)');
    }

    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
    console.log('[Storage] Configuración guardada correctamente');
    return true;
  } catch (error) {
    console.error('[Storage] Error al guardar configuración:', error);
    return false;
  }
}

// ─── Funciones del ESTADO DEL TEMPORIZADOR ────────────────────────────────────

/**
 * Guarda el estado actual del temporizador en AsyncStorage
 * Esto permite restaurar el timer al reabrir la app o al cambiar de tab
 * Se llama cada vez que el estado del timer cambia
 * @param state - Estado actual del temporizador
 */
export async function saveTimerState(state: TimerState): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.TIMER_STATE, JSON.stringify(state));
  } catch (error) {
    console.error('[Storage] Error al guardar estado del timer:', error);
  }
}

/**
 * Obtiene el estado guardado del temporizador
 * Retorna null si no hay estado guardado (primera vez o timer reseteado)
 * @returns Estado del timer o null
 */
export async function getTimerState(): Promise<TimerState | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.TIMER_STATE);
    if (!raw) return null;
    return JSON.parse(raw) as TimerState;
  } catch (error) {
    console.error('[Storage] Error al obtener estado del timer:', error);
    return null;
  }
}

/**
 * Elimina el estado guardado del temporizador
 * Se llama al resetear el timer o al completar un ciclo
 */
export async function clearTimerState(): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEYS.TIMER_STATE);
  } catch (error) {
    console.error('[Storage] Error al limpiar estado del timer:', error);
  }
}

// ─── Funciones de ESTADÍSTICAS ────────────────────────────────────────────────

/**
 * Calcula estadísticas basadas en las sesiones guardadas
 * Incluye métricas totales y desglose por los últimos 7 días
 * @returns Objeto con métricas calculadas
 */
export async function getStats() {
  try {
    const sessions = await getSessions();

    // Total de sesiones registradas
    const totalSessions = sessions.length;

    // Sesiones completadas al 100%
    const completedSessions = sessions.filter((s) => s.completed).length;

    // Minutos totales de enfoque (suma de todas las sesiones)
    const totalMinutes = sessions.reduce((acc, s) => {
      return acc + Math.floor(s.actualDuration / 60);
    }, 0);

    // Estadísticas desglosadas por los últimos 7 días (para la gráfica)
    const last7Days = getLast7DaysStats(sessions);

    return {
      totalSessions,
      completedSessions,
      totalMinutes,
      // Tasa de éxito: porcentaje de sesiones completadas vs total
      completionRate:
        totalSessions > 0
          ? Math.round((completedSessions / totalSessions) * 100)
          : 0,
      last7Days,
    };
  } catch (error) {
    console.error('[Storage] Error al calcular estadísticas:', error);
    return {
      totalSessions: 0,
      completedSessions: 0,
      totalMinutes: 0,
      completionRate: 0,
      last7Days: [],
    };
  }
}

/**
 * Agrupa las sesiones de los últimos 7 días por día
 * Genera un array con datos por día para mostrar en la gráfica
 * @param sessions - Array de todas las sesiones guardadas
 * @returns Array con {label, count, minutes} por cada uno de los 7 días
 */
function getLast7DaysStats(sessions: FocusSession[]) {
  const days: { label: string; count: number; minutes: number }[] = [];
  const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  // Genera los últimos 7 días (hoy incluido)
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);

    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);

    // Filtra sesiones que ocurrieron en ese día específico
    const daySessions = sessions.filter((s) => {
      const sessionDate = new Date(s.startTime);
      return sessionDate >= date && sessionDate < nextDay;
    });

    days.push({
      label: dayNames[date.getDay()],
      count: daySessions.length,
      minutes: daySessions.reduce(
        (acc, s) => acc + Math.floor(s.actualDuration / 60),
        0
      ),
    });
  }

  return days;
}