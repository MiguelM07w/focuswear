// src/screens/styles/timerScreen.styles.ts
// Estilos separados para TimerScreen
// Responsive: se adapta a teléfonos, smartwatches y tablets
// Incluye estilos para todas las fases del Pomodoro

import { StyleSheet } from 'react-native';
import colors from '../../theme/colors';
import {
  wp, hp, fp, responsive, TAB_BAR_BOTTOM_PADDING,
} from '../../theme/responsive';

// ─── Tamaño del círculo del timer (adaptado al dispositivo) ──────────────────
export const TIMER_CIRCLE_SIZE = Math.min(wp(220), responsive(120, 220, 280));

const styles = StyleSheet.create({

  // ─── Contenedor principal ───────────────────────────────────────────────
  container: {
    flex: 1,
    paddingBottom: TAB_BAR_BOTTOM_PADDING,
  },

  // ─── Área del timer ─────────────────────────────────────────────────────
  timerArea: {
    alignItems: 'center',
    paddingTop: hp(12),
    paddingBottom: hp(8),
  },

  // Etiqueta de la fase actual
  modeLabel: {
    color: colors.textSecondary,
    fontSize: fp(13),
    fontWeight: '600',
    marginBottom: hp(8),
    letterSpacing: 1,
  },

  // Indicador de sesión ("Sesión 2 de 4")
  sessionIndicator: {
    color: colors.textMuted,
    fontSize: fp(11),
    marginBottom: hp(14),
    letterSpacing: 0.5,
    textAlign: 'center',
  },

  // ─── Círculo del temporizador ───────────────────────────────────────────
  timerCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(14),
  },

  // Anillo de progreso dentro del círculo
  progressRing: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },

  // Texto grande del tiempo (MM:SS)
  timerText: {
    color: colors.textPrimary,
    fontSize: fp(48),
    fontWeight: 'bold',
    letterSpacing: 3,
  },

  // Label de estado debajo del tiempo
  statusLabel: {
    color: colors.textSecondary,
    fontSize: fp(11),
    marginTop: hp(2),
  },

  // ─── Barra de progreso lineal ───────────────────────────────────────────
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '75%',
    gap: wp(10),
  },

  progressBarBg: {
    flex: 1,
    height: hp(6),
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: hp(3),
    overflow: 'hidden',
  },

  progressBarFill: {
    height: '100%',
    borderRadius: hp(3),
  },

  progressText: {
    color: colors.textMuted,
    fontSize: fp(11),
    fontWeight: '600',
    width: wp(32),
    textAlign: 'right',
  },

  // ─── Indicadores de progreso del ciclo (puntos) ─────────────────────────
  cycleDotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(6),
    marginBottom: hp(6),
    paddingHorizontal: wp(20),
  },

  cycleDot: {
    width: wp(8),
    height: wp(8),
    borderRadius: wp(4),
    backgroundColor: 'rgba(255,255,255,0.1)',
  },

  cycleDotActive: {
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 4,
    elevation: 3,
  },

  cycleDotCompleted: {
    backgroundColor: colors.success,
  },

  // ─── Área de controles (botones) ────────────────────────────────────────
  controls: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp(16),
  },

  // ─── Botón principal (Iniciar / Nuevo Ciclo) ────────────────────────────
  btnPrimary: {
    width: '88%',
    borderRadius: wp(16),
    overflow: 'hidden',
  },

  btnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(12),
    paddingVertical: hp(16),
  },

  btnIconCircle: {
    width: wp(36),
    height: wp(36),
    borderRadius: wp(12),
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  btnText: {
    color: colors.textPrimary,
    fontSize: fp(15),
    fontWeight: 'bold',
  },

  // ─── Fila de controles (Pausar / Guardar / Cancelar) ───────────────────
  controlRow: {
    flexDirection: 'row',
    gap: wp(8),
    width: '100%',
  },

  controlFlex: {
    flex: 1,
  },

  controlBtn: {
    alignItems: 'center',
    gap: hp(6),
    paddingVertical: hp(14),
  },

  controlLabel: {
    fontSize: fp(10),
    fontWeight: '600',
  },

  // ─── Selector de tipo de descanso (CENTRADO) ────────────────────────────
  breakChoiceContainer: {
    alignSelf: 'center',        // ← centra el bloque completo
    width: '88%',
    marginBottom: hp(12),
  },

  breakChoiceTitle: {
    color: colors.textSecondary,
    fontSize: fp(12),
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: hp(8),
  },

  breakChoiceRow: {
    flexDirection: 'row',
    gap: wp(10),
    // No hace falta justifyContent porque los hijos tienen flex:1
  },

  breakChoiceBtn: {
    flex: 1,
    borderRadius: wp(12),
    overflow: 'hidden',
  },

  breakChoiceBtnInner: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp(14),
    gap: hp(4),
    borderRadius: wp(12),
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(255,255,255,0.03)',
  },

  breakChoiceBtnActive: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
  },

  breakChoiceBtnLabel: {
    color: colors.textSecondary,
    fontSize: fp(12),
    fontWeight: '600',
    textAlign: 'center',
  },

  breakChoiceBtnLabelActive: {
    color: colors.primaryLight,
  },

  breakChoiceBtnTime: {
    color: colors.textMuted,
    fontSize: fp(10),
    textAlign: 'center',
  },

  // ─── Información de configuración (mostrada en idle) ────────────────────
  configInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(4),
    paddingBottom: hp(8),
  },

  configText: {
    color: colors.textMuted,
    fontSize: fp(10),
  },
});

export default styles;