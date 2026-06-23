// src/services/pomodoroTimer.ts
// Motor global del Pomodoro — corre aunque el usuario no esté en la pestaña Timer.
// Fixes:
// - Doble notificación al completar fase
// - Maximum update depth exceeded
// - patchSnapshot solo notifica si el snapshot realmente cambió

import { Alert, AppState, Vibration } from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  saveSession,
  getSettings,
  saveTimerState,
  getTimerState,
  clearTimerState,
} from '../storage/storage';
import {
  scheduleTimerNotification,
  cancelAllScheduledNotifications,
  requestNotificationPermissions,
  presentPhaseCompleteNotification,
} from './notifications';
import {
  TimerStatus,
  PomodoroPhase,
  FocusSession,
  AppSettings,
  TimerState,
} from '../types';

export interface PomodoroTimerSnapshot {
  status: TimerStatus;
  phase: PomodoroPhase;
  timeLeft: number;
  totalTime: number;
  currentSession: number;
  breakChoice: 'short' | 'long';
  settings: AppSettings | null;
  initialized: boolean;
}

type Listener = (snapshot: PomodoroTimerSnapshot) => void;

const DEFAULT_SNAPSHOT: PomodoroTimerSnapshot = {
  status: 'idle',
  phase: 'focus',
  timeLeft: 25 * 60,
  totalTime: 25 * 60,
  currentSession: 1,
  breakChoice: 'short',
  settings: null,
  initialized: false,
};

class PomodoroTimerEngine {
  private listeners = new Set<Listener>();
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private appStateSub: { remove: () => void } | null = null;
  private initialized = false;

  private startTimeRef: Date | null = null;
  private runningStartRef: number | null = null;
  private phaseEndTimestampRef: number | null = null;
  private pausedTimeLeftRef = 25 * 60;
  private statusRef: TimerStatus = 'idle';
  private phaseRef: PomodoroPhase = 'focus';
  private totalTimeRef = 25 * 60;
  private settingsRef: AppSettings | null = null;
  private currentSessionRef = 1;
  private breakChoiceRef: 'short' | 'long' = 'short';

  // ─── Fix 1: Flag único y global para evitar doble ejecución ──────────
  private phaseCompleteHandledRef = false;

  // ─── Fix 2: Flag para evitar doble notificación ───────────────────────
  private notificationScheduledRef = false;

  private restoredRef = false;

  // ─── Fix 3: Último timeLeft notificado (evita re-renders innecesarios) ─
  private lastNotifiedTimeLeft = -1;

  private snapshot: PomodoroTimerSnapshot = { ...DEFAULT_SNAPSHOT };

  // ════════════════════════════════════════════════════════════════════════
  // API PÚBLICA
  // ════════════════════════════════════════════════════════════════════════

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.snapshot);
    return () => this.listeners.delete(listener);
  }

  getSnapshot(): PomodoroTimerSnapshot {
    return this.snapshot;
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;
    await this.loadSettings(true);
    this.startEngine();
  }

  async refreshSettings(): Promise<void> {
    await this.loadSettings(false);
  }

  setBreakChoice(choice: 'short' | 'long'): void {
    if (this.statusRef !== 'idle') return;
    this.breakChoiceRef = choice;
    this.patchSnapshot({ breakChoice: choice });
  }

  async startSession(): Promise<{ ok: true } | { ok: false; message: string }> {
    if (this.statusRef === 'running') {
      return { ok: false, message: 'Ya hay una sesión en curso.' };
    }
    if (this.snapshot.timeLeft <= 0) {
      return { ok: false, message: 'Revisa la configuración.' };
    }

    if (this.settingsRef?.notificationsEnabled) {
      await requestNotificationPermissions();
    }

    this.startTimeRef = new Date();
    this.setPhaseTiming(this.snapshot.timeLeft);

    // ─── Fix 1 + 2: Resetear ambos flags al iniciar ───────────────────
    this.phaseCompleteHandledRef = false;
    this.notificationScheduledRef = false;
    this.lastNotifiedTimeLeft = -1;

    this.statusRef = 'running';
    this.patchSnapshot({ status: 'running', timeLeft: this.snapshot.timeLeft });
    await this.triggerHaptic('light');

    // ─── Fix 2: Solo una notificación al iniciar ──────────────────────
    if (this.settingsRef?.notificationsEnabled && !this.notificationScheduledRef) {
      this.notificationScheduledRef = true;
      await this.schedulePhaseNotification(this.phaseRef, this.snapshot.timeLeft);
    }

    await this.persistTimerState();
    return { ok: true };
  }

  async pauseSession(): Promise<void> {
    if (this.statusRef !== 'running') return;

    const remaining = Math.max(this.getRemainingSeconds(), 0);
    this.pausedTimeLeftRef = remaining;
    this.runningStartRef = null;
    this.phaseEndTimestampRef = null;
    this.notificationScheduledRef = false;
    this.lastNotifiedTimeLeft = -1;

    this.statusRef = 'paused';
    this.patchSnapshot({ status: 'paused', timeLeft: remaining });
    await this.triggerHaptic('medium');
    await cancelAllScheduledNotifications();
    await this.persistTimerState();
  }

  async resumeSession(): Promise<void> {
    if (this.statusRef !== 'paused') return;

    this.setPhaseTiming(this.pausedTimeLeftRef);

    // ─── Fix 1 + 2: Resetear flags al reanudar ───────────────────────
    this.phaseCompleteHandledRef = false;
    this.notificationScheduledRef = false;
    this.lastNotifiedTimeLeft = -1;

    this.statusRef = 'running';
    this.patchSnapshot({ status: 'running', timeLeft: this.pausedTimeLeftRef });
    await this.triggerHaptic('light');

    // ─── Fix 2: Solo una notificación al reanudar ─────────────────────
    if (this.settingsRef?.notificationsEnabled && !this.notificationScheduledRef) {
      this.notificationScheduledRef = true;
      await this.schedulePhaseNotification(this.phaseRef, this.pausedTimeLeftRef);
    }

    await this.persistTimerState();
  }

  async resetTimer(): Promise<void> {
    this.runningStartRef = null;
    this.phaseEndTimestampRef = null;
    this.startTimeRef = null;
    this.phaseCompleteHandledRef = false;
    this.notificationScheduledRef = false;
    this.lastNotifiedTimeLeft = -1;
    this.statusRef = 'idle';
    this.phaseRef = 'focus';
    this.currentSessionRef = 1;

    const duration = this.settingsRef
      ? this.settingsRef.focusDuration * 60
      : 25 * 60;

    this.pausedTimeLeftRef = duration;
    this.totalTimeRef = duration;

    this.patchSnapshot({
      status: 'idle',
      phase: 'focus',
      currentSession: 1,
      timeLeft: duration,
      totalTime: duration,
    });

    await clearTimerState();
    await cancelAllScheduledNotifications();
  }

  finishSession():
    | { ok: true; elapsed: number }
    | { ok: false; reason: 'too_short' | 'idle' } {
    if (this.statusRef !== 'running' && this.statusRef !== 'paused') {
      return { ok: false, reason: 'idle' };
    }

    let elapsed: number;
    if (this.runningStartRef) {
      const re = Math.floor((Date.now() - this.runningStartRef) / 1000);
      elapsed = this.snapshot.totalTime - (this.pausedTimeLeftRef - re);
    } else {
      elapsed = this.snapshot.totalTime - this.pausedTimeLeftRef;
    }
    elapsed = Math.max(elapsed, 0);

    if (elapsed < 60) {
      return { ok: false, reason: 'too_short' };
    }

    return { ok: true, elapsed };
  }

  async saveAndReset(elapsed: number): Promise<void> {
    await this.saveFocusSession(elapsed, false);
    await this.resetTimer();
  }

  syncFromBackground(): void {
    this.processTimerCatchUp();
  }

  // ════════════════════════════════════════════════════════════════════════
  // MOTOR INTERNO
  // ════════════════════════════════════════════════════════════════════════

  private startEngine(): void {
    if (this.intervalId) return;

    this.intervalId = setInterval(() => {
      if (this.statusRef === 'running' && this.phaseEndTimestampRef !== null) {
        this.tickTimer();
      }
    }, 250);

    if (this.appStateSub) return;

    this.appStateSub = AppState.addEventListener('change', (next) => {
      if (
        next === 'active' &&
        this.statusRef === 'running' &&
        this.phaseEndTimestampRef !== null
      ) {
        this.processTimerCatchUp();
      }
    });
  }

  /**
   * Fix 3: patchSnapshot solo notifica a listeners si algo cambió realmente.
   * Esto evita el "Maximum update depth exceeded" porque React no recibe
   * setState con el mismo valor en cada tick de 250ms.
   */
  private patchSnapshot(partial: Partial<PomodoroTimerSnapshot>): void {
    const next = { ...this.snapshot, ...partial };

    // Verificar si algo cambió
    let hasChanged = false;
    for (const key in partial) {
      if (
        this.snapshot[key as keyof PomodoroTimerSnapshot] !==
        next[key as keyof PomodoroTimerSnapshot]
      ) {
        hasChanged = true;
        break;
      }
    }

    // Solo notificar si hay cambios reales
    if (!hasChanged) return;

    this.snapshot = next;
    this.listeners.forEach((listener) => listener(this.snapshot));
  }

  private async loadSettings(isFirstLoad: boolean): Promise<void> {
    try {
      const settings = await getSettings();
      this.settingsRef = settings;

      if (isFirstLoad && !this.restoredRef) {
        this.restoredRef = true;
        const saved = await getTimerState();
        if (saved && saved.status !== 'idle' && saved.status !== 'finished') {
          this.restoreTimerState(saved);
          this.patchSnapshot({
            settings,
            initialized: true,
            status: this.statusRef,
            phase: this.phaseRef,
            timeLeft: this.snapshot.timeLeft,
            totalTime: this.totalTimeRef,
            currentSession: this.currentSessionRef,
            breakChoice: this.breakChoiceRef,
          });
          return;
        }
      }

      const patch: Partial<PomodoroTimerSnapshot> = { settings, initialized: true };

      if (this.statusRef === 'idle') {
        const secs = settings.focusDuration * 60;
        this.pausedTimeLeftRef = secs;
        this.totalTimeRef = secs;
        patch.timeLeft = secs;
        patch.totalTime = secs;
      }

      this.patchSnapshot(patch);
    } catch {
      this.patchSnapshot({ initialized: true });
    }
  }

  private setPhaseTiming(durationSeconds: number): void {
    const now = Date.now();
    this.runningStartRef = now;
    this.pausedTimeLeftRef = durationSeconds;
    this.phaseEndTimestampRef = now + durationSeconds * 1000;
  }

  private getRemainingSeconds(): number {
    if (this.phaseEndTimestampRef !== null) {
      return Math.ceil((this.phaseEndTimestampRef - Date.now()) / 1000);
    }
    return this.pausedTimeLeftRef;
  }

  private getPhaseNotificationMessage(phaseType: PomodoroPhase) {
    if (phaseType === 'focus') {
      return {
        title: '🎯 ¡Enfoque completado!',
        body: 'Es hora de tomar un descanso.',
      };
    }
    return {
      title: '☕ ¡Descanso terminado!',
      body: '¡Vuelve al enfoque!',
    };
  }

  private async schedulePhaseNotification(
    phaseType: PomodoroPhase,
    durationSeconds: number
  ): Promise<void> {
    const settings = this.settingsRef;
    if (!settings?.notificationsEnabled || this.phaseEndTimestampRef === null) return;

    const msg = this.getPhaseNotificationMessage(phaseType);
    await scheduleTimerNotification(durationSeconds, msg.title, msg.body, {
      soundEnabled: settings.soundEnabled,
      endTimestamp: this.phaseEndTimestampRef,
    });
  }

  /**
   * Fix 3: tickTimer solo hace patchSnapshot si el segundo cambió.
   * Evita setState en cada tick de 250ms cuando el segundo no cambió.
   */
  private tickTimer(): void {
    const remaining = this.getRemainingSeconds();

    if (remaining <= 0) {
      // ─── Fix 1: Doble protección con flag ────────────────────────────
      if (this.phaseCompleteHandledRef) return;
      this.phaseCompleteHandledRef = true;

      // Solo actualizar UI si el timeLeft no es ya 0
      if (this.snapshot.timeLeft !== 0) {
        this.patchSnapshot({ timeLeft: 0 });
      }

      void this.handlePhaseComplete();
      return;
    }

    // ─── Fix 3: Solo actualizar si el segundo cambió ──────────────────
    const secondChanged = remaining !== this.lastNotifiedTimeLeft;
    if (secondChanged) {
      this.lastNotifiedTimeLeft = remaining;
      if (remaining !== this.snapshot.timeLeft) {
        this.patchSnapshot({ timeLeft: remaining });
      }
    }
  }

  private processTimerCatchUp(): void {
    if (this.statusRef !== 'running' || this.phaseEndTimestampRef === null) return;
    if (this.phaseCompleteHandledRef) return;

    const remaining = this.getRemainingSeconds();
    if (remaining > 0) {
      // No hay catch-up necesario
      if (remaining !== this.snapshot.timeLeft) {
        this.patchSnapshot({ timeLeft: remaining });
      }
      return;
    }

    let safety = 12;
    let phasesAdvanced = 0;
    let lastCompletedPhase: PomodoroPhase | null = null;
    let lastTransition: ReturnType<typeof this.transitionToNextPhase> | null = null;

    while (safety-- > 0 && this.getRemainingSeconds() <= 0) {
      // ─── Fix 1: Evitar doble manejo en catch-up ──────────────────────
      if (this.phaseCompleteHandledRef) break;
      this.phaseCompleteHandledRef = true;

      phasesAdvanced += 1;
      lastCompletedPhase = this.phaseRef;
      lastTransition = this.transitionToNextPhase();

      if (lastTransition.type === 'finished') {
        if (lastCompletedPhase) {
          void this.applyPhaseCompleteSideEffects(
            lastCompletedPhase,
            lastTransition
          );
        }
        return;
      }

      // Resetear flag para la siguiente fase
      this.phaseCompleteHandledRef = false;

      if (this.statusRef !== 'running') return;
    }

    const newRemaining = this.getRemainingSeconds();
    if (newRemaining !== this.snapshot.timeLeft) {
      this.patchSnapshot({ timeLeft: Math.max(newRemaining, 0) });
    }

    if (
      phasesAdvanced > 0 &&
      lastCompletedPhase &&
      lastTransition?.type === 'continued'
    ) {
      void this.applyPhaseCompleteSideEffects(
        lastCompletedPhase,
        lastTransition,
        { quiet: phasesAdvanced > 1 }
      );
    }
  }

  private restoreTimerState(saved: TimerState): void {
    this.phaseRef = saved.phase;
    this.currentSessionRef = saved.currentSession;
    this.totalTimeRef = saved.totalTime;
    this.breakChoiceRef = saved.breakChoice;
    this.startTimeRef = saved.sessionStartTime
      ? new Date(saved.sessionStartTime)
      : null;

    if (saved.status === 'running') {
      this.pausedTimeLeftRef = saved.pausedTimeLeft;
      this.runningStartRef = saved.runningStartTimestamp;
      this.phaseEndTimestampRef =
        saved.phaseEndTimestamp ??
        (saved.runningStartTimestamp
          ? saved.runningStartTimestamp + saved.pausedTimeLeft * 1000
          : null);

      const remaining = this.getRemainingSeconds();
      this.statusRef = 'running';

      if (remaining <= 0) {
        this.patchSnapshot({
          status: 'running',
          phase: saved.phase,
          currentSession: saved.currentSession,
          totalTime: saved.totalTime,
          breakChoice: saved.breakChoice,
          timeLeft: 0,
        });
        // No llamar processTimerCatchUp directamente aquí para evitar
        // conflictos con la inicialización — se procesará en el próximo tick
        setTimeout(() => this.processTimerCatchUp(), 100);
      } else {
        this.patchSnapshot({
          status: 'running',
          phase: saved.phase,
          currentSession: saved.currentSession,
          totalTime: saved.totalTime,
          breakChoice: saved.breakChoice,
          timeLeft: remaining,
        });
        // ─── Fix 2: Solo una notificación al restaurar ────────────────
        if (!this.notificationScheduledRef) {
          this.notificationScheduledRef = true;
          void this.schedulePhaseNotification(saved.phase, remaining);
        }
      }
    } else if (saved.status === 'paused') {
      this.pausedTimeLeftRef = saved.pausedTimeLeft;
      this.runningStartRef = null;
      this.phaseEndTimestampRef = null;
      this.statusRef = 'paused';
      this.patchSnapshot({
        status: 'paused',
        phase: saved.phase,
        currentSession: saved.currentSession,
        totalTime: saved.totalTime,
        breakChoice: saved.breakChoice,
        timeLeft: saved.pausedTimeLeft,
      });
    }
  }

  private async persistTimerState(): Promise<void> {
    if (this.statusRef === 'idle' || this.statusRef === 'finished') return;

    const remaining = this.getRemainingSeconds();
    const state: TimerState = {
      status: this.statusRef,
      phase: this.phaseRef,
      currentSession: this.currentSessionRef,
      totalTime: this.totalTimeRef,
      pausedTimeLeft:
        this.statusRef === 'running' ? Math.max(remaining, 0) : this.pausedTimeLeftRef,
      runningStartTimestamp: this.runningStartRef,
      phaseEndTimestamp: this.phaseEndTimestampRef,
      sessionStartTime: this.startTimeRef?.toISOString() ?? null,
      breakChoice: this.breakChoiceRef,
    };
    await saveTimerState(state);
  }

  /**
   * startNewPhase - Inicia una nueva fase y resetea el flag de notificación.
   */
  private startNewPhase(
    newPhase: PomodoroPhase,
    durationSeconds: number,
    newSession?: number
  ): void {
    this.phaseRef = newPhase;
    this.totalTimeRef = durationSeconds;
    this.setPhaseTiming(durationSeconds);

    if (newSession !== undefined) {
      this.currentSessionRef = newSession;
      this.startTimeRef = new Date();
    }

    // ─── Fix 1 + 2: Resetear ambos flags al iniciar nueva fase ───────
    this.phaseCompleteHandledRef = false;
    this.notificationScheduledRef = false;
    this.lastNotifiedTimeLeft = -1;

    this.statusRef = 'running';

    this.patchSnapshot({
      status: 'running',
      phase: newPhase,
      timeLeft: durationSeconds,
      totalTime: durationSeconds,
      currentSession: this.currentSessionRef,
    });

    void this.persistTimerState();
  }

  /**
   * transitionToNextPhase - Calcula y aplica la siguiente fase.
   * NO envía notificaciones (eso lo hace applyPhaseCompleteSideEffects).
   */
  private transitionToNextPhase():
    | { type: 'finished' }
    | { type: 'continued'; newPhase: PomodoroPhase; durationSeconds: number } {
    const settings = this.settingsRef;

    if (!settings) {
      this.runningStartRef = null;
      this.phaseEndTimestampRef = null;
      this.statusRef = 'finished';
      this.patchSnapshot({ status: 'finished' });
      return { type: 'finished' };
    }

    if (this.phaseRef === 'focus') {
      void this.saveFocusSession(this.totalTimeRef, true);

      if (
        settings.sessionsPerCycle <= 1 ||
        this.currentSessionRef >= settings.sessionsPerCycle
      ) {
        this.runningStartRef = null;
        this.phaseEndTimestampRef = null;
        this.statusRef = 'finished';
        this.patchSnapshot({ status: 'finished' });
        return { type: 'finished' };
      }

      const breakDuration =
        this.breakChoiceRef === 'long'
          ? settings.longBreakDuration * 60
          : settings.shortBreakDuration * 60;
      const breakPhase: PomodoroPhase =
        this.breakChoiceRef === 'long' ? 'longBreak' : 'shortBreak';

      this.startNewPhase(breakPhase, breakDuration);
      return {
        type: 'continued',
        newPhase: breakPhase,
        durationSeconds: breakDuration,
      };
    }

    const nextSession = this.currentSessionRef + 1;
    const focusDuration = settings.focusDuration * 60;
    this.startNewPhase('focus', focusDuration, nextSession);
    return {
      type: 'continued',
      newPhase: 'focus',
      durationSeconds: focusDuration,
    };
  }

  /**
   * applyPhaseCompleteSideEffects - Efectos secundarios al completar fase.
   * Fix 2: Solo programa UNA notificación por transición.
   */
  private async applyPhaseCompleteSideEffects(
    completedPhase: PomodoroPhase,
    transition: ReturnType<typeof this.transitionToNextPhase>,
    options?: { quiet?: boolean }
  ): Promise<void> {
    const settings = this.settingsRef;
    const completedMsg = this.getPhaseNotificationMessage(completedPhase);

    if (!options?.quiet) {
      Vibration.vibrate([0, 500, 200, 500]);
      await this.triggerHaptic('heavy');

      // ─── Fix 2: Presentar notificación inmediata solo una vez ─────
      if (settings?.notificationsEnabled) {
        await presentPhaseCompleteNotification(
          completedMsg.title,
          completedMsg.body,
          settings.soundEnabled
        );
      }
    }

    if (transition.type === 'finished') {
      await clearTimerState();
      await cancelAllScheduledNotifications();

      if (settings?.notificationsEnabled && !options?.quiet) {
        await scheduleTimerNotification(
          1,
          '🏆 ¡Ciclo completado!',
          `Completaste ${settings.sessionsPerCycle} sesiones.`,
          { soundEnabled: settings.soundEnabled }
        );
        Alert.alert(
          '🏆 ¡Ciclo completado!',
          `Has completado ${settings.sessionsPerCycle} sesión(es). ¡Excelente trabajo!`
        );
      }
      return;
    }

    // ─── Fix 2: Programar notificación de la siguiente fase solo una vez
    if (settings?.notificationsEnabled && !this.notificationScheduledRef) {
      this.notificationScheduledRef = true;
      await this.schedulePhaseNotification(
        transition.newPhase,
        transition.durationSeconds
      );
    }
  }

  /**
   * handlePhaseComplete - Punto de entrada al completar una fase.
   * Fix 1: La protección con phaseCompleteHandledRef ya está en tickTimer.
   * Aquí solo coordinamos transición y efectos secundarios.
   */
  private async handlePhaseComplete(): Promise<void> {
    const completedPhase = this.phaseRef;
    const transition = this.transitionToNextPhase();
    await this.applyPhaseCompleteSideEffects(completedPhase, transition);
  }

  private async saveFocusSession(
    duration: number,
    completed: boolean
  ): Promise<void> {
    try {
      if (!this.startTimeRef) return;
      const session: FocusSession = {
        id: `session_${Date.now()}`,
        startTime: this.startTimeRef.toISOString(),
        endTime: new Date().toISOString(),
        plannedDuration: Math.floor(this.totalTimeRef / 60),
        actualDuration: duration,
        completed,
        label: 'Sesión de Enfoque',
      };
      await saveSession(session);
    } catch {
      console.error('[PomodoroTimer] Error guardando sesión');
    }
  }

  private async triggerHaptic(
    type: 'light' | 'medium' | 'heavy'
  ): Promise<void> {
    try {
      if (this.settingsRef && !this.settingsRef.hapticsEnabled) return;
      const map = {
        light: Haptics.ImpactFeedbackStyle.Light,
        medium: Haptics.ImpactFeedbackStyle.Medium,
        heavy: Haptics.ImpactFeedbackStyle.Heavy,
      };
      await Haptics.impactAsync(map[type]);
    } catch {
      // noop
    }
  }
}

export const pomodoroTimer = new PomodoroTimerEngine();