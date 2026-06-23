// src/screens/TimerScreen.tsx
// UI del temporizador Pomodoro. La lógica corre en pomodoroTimer (global).
// Fix: useFocusEffect con dependencias estables para evitar bucle infinito.

import React, { useCallback, useRef } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import colors from '../theme/colors';
import { TIMER_CIRCLE_SIZE } from './styles/timerScreen.styles';
import styles from './styles/timerScreen.styles';
import AnimatedBackground from '../components/AnimatedBackground';
import GlassCard from '../components/GlassCard';
import { useTimer } from '../context/TimerContext';

export default function TimerScreen() {
  const {
    status,
    phase,
    timeLeft,
    totalTime,
    settings,
    currentSession,
    breakChoice,
    setBreakChoice,
    startSession,
    pauseSession,
    resumeSession,
    resetTimer,
    refreshSettings,
    syncFromBackground,
    finishSession,
    saveAndReset,
  } = useTimer();

  // ─── Fix: Guardar las funciones en refs para evitar dependencias inestables ──
  // refreshSettings y syncFromBackground son funciones nuevas en cada render
  // del contexto. Al ponerlas como dependencias del useCallback, se re-ejecuta
  // en cada render → bucle infinito.
  // Solución: usar refs que apuntan siempre a la versión más reciente.
  const refreshSettingsRef = useRef(refreshSettings);
  const syncFromBackgroundRef = useRef(syncFromBackground);

  // Mantener las refs actualizadas sin causar re-renders
  refreshSettingsRef.current = refreshSettings;
  syncFromBackgroundRef.current = syncFromBackground;

  // ─── Fix: useCallback con array de dependencias vacío ────────────────────────
  // Como usamos refs, el callback nunca cambia pero siempre llama
  // a la versión más reciente de las funciones.
  useFocusEffect(
    useCallback(() => {
      void refreshSettingsRef.current();
      syncFromBackgroundRef.current();
    }, []) // ← Array vacío: el callback se crea UNA sola vez
  );

  // ─── Handlers de UI ──────────────────────────────────────────────────────────

  async function handleStartSession() {
    const result = await startSession();
    if (!result.ok) {
      Alert.alert('Error', result.message);
    }
  }

  function handleFinishSession() {
    const result = finishSession();
    if (!result.ok) {
      if (result.reason === 'too_short') {
        Alert.alert('Sesión muy corta', 'Completa al menos 1 minuto.', [
          { text: 'Continuar' },
          { text: 'Cancelar sesión', onPress: handleCancelSession },
        ]);
      }
      return;
    }

    Alert.alert(
      'Finalizar sesión',
      `¿Guardar? (${Math.floor(result.elapsed / 60)} min)`,
      [
        { text: 'Continuar', style: 'cancel' },
        {
          text: 'Guardar',
          onPress: () => void saveAndReset(result.elapsed),
        },
      ]
    );
  }

  function handleCancelSession() {
    Alert.alert('Cancelar', '¿Perder el progreso?', [
      { text: 'Continuar', style: 'cancel' },
      {
        text: 'Cancelar sesión',
        style: 'destructive',
        onPress: () => void resetTimer(),
      },
    ]);
  }

  // ─── Funciones de formato y visualización ────────────────────────────────────

  function formatTime(secs: number): string {
    if (secs < 0) return '00:00';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  function getProgress(): number {
    if (totalTime === 0) return 0;
    return 1 - timeLeft / totalTime;
  }

  function getPhaseLabel(): string {
    switch (phase) {
      case 'focus': return '🎯 Modo Enfoque';
      case 'shortBreak': return '☕ Descanso Corto';
      case 'longBreak': return '🌙 Descanso Largo';
    }
  }

  function getStatusLabel(): string {
    switch (status) {
      case 'idle': return 'Listo para empezar';
      case 'running':
        return phase === 'focus' ? '🎯 En enfoque' : '☕ Descansando';
      case 'paused': return '⏸ Pausado';
      case 'finished': return '✅ ¡Ciclo completado!';
    }
  }

  function getPhaseColor(): string {
    switch (phase) {
      case 'focus': return colors.primary;
      case 'shortBreak': return colors.shortBreak;
      case 'longBreak': return colors.longBreak;
    }
  }

  function getPhaseGradient(): [string, string] {
    switch (phase) {
      case 'focus': return colors.gradientFocus;
      case 'shortBreak': return colors.gradientShortBreak;
      case 'longBreak': return colors.gradientLongBreak;
    }
  }

  function getStatusColor(): string {
    switch (status) {
      case 'running': return getPhaseColor();
      case 'paused': return colors.warning;
      case 'finished': return colors.success;
      default: return colors.textMuted;
    }
  }

  // ─── Variables de render ──────────────────────────────────────────────────────
  const progress = getProgress();
  const circleSize = TIMER_CIRCLE_SIZE;
  const sessionsTotal = settings?.sessionsPerCycle ?? 4;

  // ─── Render ───────────────────────────────────────────────────────────────────
  return (
    <AnimatedBackground intensity={status === 'running' ? 'high' : 'medium'}>
      <View style={styles.container}>

        {/* ─── Timer Area ──────────────────────────────────────────── */}
        <View style={styles.timerArea}>
          <Text style={[styles.modeLabel, { color: getPhaseColor() }]}>
            {getPhaseLabel()}
          </Text>

          {settings && sessionsTotal > 1 && (
            <Text style={styles.sessionIndicator}>
              Sesión {currentSession} de {sessionsTotal}
            </Text>
          )}

          {/* Círculo del timer */}
          <GlassCard
            style={[
              styles.timerCircle,
              {
                width: circleSize,
                height: circleSize,
                borderRadius: circleSize / 2,
              },
            ]}
            intensity="light"
            glowColor={getStatusColor()}
          >
            <View
              style={[
                styles.progressRing,
                {
                  width: circleSize - 16,
                  height: circleSize - 16,
                  borderRadius: (circleSize - 16) / 2,
                  borderColor: getStatusColor() + '40',
                },
              ]}
            >
              <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
              <Text style={styles.statusLabel}>{getStatusLabel()}</Text>
            </View>
          </GlassCard>

          {/* Barra de progreso */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBarBg}>
              <LinearGradient
                colors={
                  status === 'finished'
                    ? colors.gradientSuccess
                    : getPhaseGradient()
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[
                  styles.progressBarFill,
                  { width: `${Math.max(progress * 100, 1)}%` },
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              {Math.round(progress * 100)}%
            </Text>
          </View>
        </View>

        {/* ─── Puntos del ciclo ────────────────────────────────────── */}
        {settings && sessionsTotal > 1 && (
          <View style={styles.cycleDotsContainer}>
            {Array.from({ length: sessionsTotal }, (_, i) => (
              <View
                key={i}
                style={[
                  styles.cycleDot,
                  i + 1 < currentSession && styles.cycleDotCompleted,
                  i + 1 === currentSession && styles.cycleDotActive,
                ]}
              />
            ))}
          </View>
        )}

        {/* ─── Selector de tipo de descanso ────────────────────────── */}
        {status === 'idle' && settings && sessionsTotal > 1 && (
          <View style={styles.breakChoiceContainer}>
            <Text style={styles.breakChoiceTitle}>
              Tipo de descanso entre sesiones
            </Text>
            <View style={styles.breakChoiceRow}>
              {/* Descanso corto */}
              <TouchableOpacity
                style={styles.breakChoiceBtn}
                onPress={() => setBreakChoice('short')}
                activeOpacity={0.8}
              >
                <View
                  style={[
                    styles.breakChoiceBtnInner,
                    breakChoice === 'short' && styles.breakChoiceBtnActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.breakChoiceBtnLabel,
                      breakChoice === 'short' &&
                        styles.breakChoiceBtnLabelActive,
                    ]}
                  >
                    ☕ Corto
                  </Text>
                  <Text style={styles.breakChoiceBtnTime}>
                    {settings.shortBreakDuration} min
                  </Text>
                </View>
              </TouchableOpacity>

              {/* Descanso largo */}
              <TouchableOpacity
                style={styles.breakChoiceBtn}
                onPress={() => setBreakChoice('long')}
                activeOpacity={0.8}
              >
                <View
                  style={[
                    styles.breakChoiceBtnInner,
                    breakChoice === 'long' && styles.breakChoiceBtnActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.breakChoiceBtnLabel,
                      breakChoice === 'long' &&
                        styles.breakChoiceBtnLabelActive,
                    ]}
                  >
                    🌙 Largo
                  </Text>
                  <Text style={styles.breakChoiceBtnTime}>
                    {settings.longBreakDuration} min
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ─── Controles ───────────────────────────────────────────── */}
        <View style={styles.controls}>

          {/* Estado idle → Iniciar */}
          {status === 'idle' && (
            <TouchableOpacity
              style={styles.btnPrimary}
              onPress={handleStartSession}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={colors.gradientFocus}
                style={styles.btnGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <View style={styles.btnIconCircle}>
                  <Ionicons name="play" size={20} color={colors.textPrimary} />
                </View>
                <Text style={styles.btnText}>Iniciar Sesión</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}

          {/* Estado running / paused → Pausar, Guardar, Cancelar */}
          {(status === 'running' || status === 'paused') && (
            <View style={styles.controlRow}>
              {/* Pausar / Reanudar */}
              <TouchableOpacity
                style={styles.controlFlex}
                onPress={() =>
                  void (status === 'running' ? pauseSession() : resumeSession())
                }
                activeOpacity={0.8}
              >
                <GlassCard
                  style={styles.controlBtn}
                  glowColor={
                    status === 'running' ? colors.warning : colors.primary
                  }
                >
                  <Ionicons
                    name={status === 'running' ? 'pause' : 'play'}
                    size={20}
                    color={
                      status === 'running'
                        ? colors.warning
                        : colors.primaryLight
                    }
                  />
                  <Text
                    style={[
                      styles.controlLabel,
                      {
                        color:
                          status === 'running'
                            ? colors.warning
                            : colors.primaryLight,
                      },
                    ]}
                  >
                    {status === 'running' ? 'Pausar' : 'Reanudar'}
                  </Text>
                </GlassCard>
              </TouchableOpacity>

              {/* Guardar (solo en fase focus) */}
              {phase === 'focus' && (
                <TouchableOpacity
                  style={styles.controlFlex}
                  onPress={handleFinishSession}
                  activeOpacity={0.8}
                >
                  <GlassCard
                    style={styles.controlBtn}
                    glowColor={colors.success}
                  >
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color={colors.success}
                    />
                    <Text
                      style={[
                        styles.controlLabel,
                        { color: colors.success },
                      ]}
                    >
                      Guardar
                    </Text>
                  </GlassCard>
                </TouchableOpacity>
              )}

              {/* Cancelar */}
              <TouchableOpacity
                style={styles.controlFlex}
                onPress={handleCancelSession}
                activeOpacity={0.8}
              >
                <GlassCard
                  style={styles.controlBtn}
                  glowColor={colors.error}
                >
                  <Ionicons
                    name="close-circle"
                    size={20}
                    color={colors.error}
                  />
                  <Text
                    style={[styles.controlLabel, { color: colors.error }]}
                  >
                    Cancelar
                  </Text>
                </GlassCard>
              </TouchableOpacity>
            </View>
          )}

          {/* Estado finished → Nuevo Ciclo */}
          {status === 'finished' && (
            <TouchableOpacity
              style={styles.btnPrimary}
              onPress={() => void resetTimer()}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={colors.gradientSuccess}
                style={styles.btnGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <View style={styles.btnIconCircle}>
                  <Ionicons
                    name="refresh"
                    size={20}
                    color={colors.textPrimary}
                  />
                </View>
                <Text style={styles.btnText}>Nuevo Ciclo</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>

        {/* ─── Info de configuración ────────────────────────────────── */}
        {settings && status === 'idle' && (
          <View style={styles.configInfo}>
            <Ionicons
              name="information-circle-outline"
              size={13}
              color={colors.textMuted}
            />
            <Text style={styles.configText}>
              Enfoque: {settings.focusDuration}min · Sesiones: {sessionsTotal}
            </Text>
          </View>
        )}

      </View>
    </AnimatedBackground>
  );
}