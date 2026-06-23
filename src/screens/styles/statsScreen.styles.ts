// src/screens/styles/statsScreen.styles.ts
// Estilos para StatsScreen con gráficas mejoradas,
// racha, promedios, resumen semanal y detalle por día.

import { StyleSheet } from 'react-native';
import colors from '../../theme/colors';
import { wp, hp, fp, TAB_BAR_BOTTOM_PADDING } from '../../theme/responsive';

const styles = StyleSheet.create({

  // ─── Layout principal ─────────────────────────────────────────────────
  container: {
    flex: 1,
  },
  content: {
    padding: wp(16),
    paddingBottom: TAB_BAR_BOTTOM_PADDING + 30,
  },

  // ─── Estado de carga ──────────────────────────────────────────────────
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: hp(10),
  },
  loadingText: {
    color: colors.textSecondary,
    fontSize: fp(13),
  },

  // ─── Títulos de sección ───────────────────────────────────────────────
  sectionTitle: {
    color: colors.textMuted,
    fontSize: fp(11),
    fontWeight: '700',
    letterSpacing: 2,
    marginTop: hp(14),
    marginBottom: hp(10),
  },

  // ─── Grid de tarjetas (métricas) ──────────────────────────────────────
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: wp(8),
  },

  // ─── Tarjeta de métrica individual ────────────────────────────────────
  statCard: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'flex-start',
    gap: hp(6),
    paddingVertical: hp(14),
  },
  statIcon: {
    width: wp(34),
    height: wp(34),
    borderRadius: wp(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  statNumber: {
    color: colors.textPrimary,
    fontSize: fp(26),
    fontWeight: 'bold',
  },
  statLabel: {
    color: colors.textSecondary,
    fontSize: fp(10),
    letterSpacing: 0.3,
  },

  // ─── Tarjetas de racha y promedios ────────────────────────────────────
  streakCard: {
    flex: 1,
    minWidth: '45%',
    paddingVertical: hp(12),
    paddingHorizontal: wp(12),
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(10),
  },
  streakInfo: {
    flex: 1,
  },
  streakNumber: {
    color: colors.textPrimary,
    fontSize: fp(20),
    fontWeight: 'bold',
  },
  streakLabel: {
    color: colors.textSecondary,
    fontSize: fp(10),
    marginTop: hp(1),
  },

  // ─── Gráficas (barras y líneas) ───────────────────────────────────────
  chartCard: {
    overflow: 'hidden',
  },
  chartInner: {
    padding: wp(4),
    paddingTop: hp(8),
  },
  chart: {
    borderRadius: wp(12),
  },

  // ─── Estado vacío de gráfica ──────────────────────────────────────────
  emptyChart: {
    alignItems: 'center',
    gap: hp(10),
    paddingVertical: hp(28),
  },
  emptyChartText: {
    color: colors.textSecondary,
    fontSize: fp(12),
    textAlign: 'center',
  },

  // ─── Detalle por día ──────────────────────────────────────────────────
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(8),
    paddingVertical: hp(8),
  },

  // Punto indicador de actividad del día
  dayIndicator: {
    width: wp(6),
    height: wp(6),
    borderRadius: wp(3),
  },

  // Nombre del día
  dayLabel: {
    color: colors.textMuted,
    fontSize: fp(11),
    fontWeight: '600',
    width: wp(32),
  },
  dayLabelActive: {
    color: colors.textSecondary,
  },

  // Barra de progreso del día
  dayBarBg: {
    flex: 1,
    height: hp(6),
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: hp(3),
    overflow: 'hidden',
  },
  dayBarFill: {
    height: '100%',
    borderRadius: hp(3),
  },

  // Datos numéricos del día
  dayData: {
    alignItems: 'flex-end',
    width: wp(50),
  },
  dayMinutes: {
    color: colors.textSecondary,
    fontSize: fp(11),
    fontWeight: '600',
  },
  dayMinutesActive: {
    color: colors.textPrimary,
  },
  dayCount: {
    color: colors.textMuted,
    fontSize: fp(9),
  },
  dayDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.03)',
    marginLeft: wp(14),
  },

  // ─── Resumen semanal ──────────────────────────────────────────────────
  weeklySummaryCard: {
    marginTop: hp(12),
    paddingVertical: hp(14),
  },
  weeklySummaryTitle: {
    color: colors.textSecondary,
    fontSize: fp(11),
    fontWeight: '700',
    letterSpacing: 1,
    textAlign: 'center',
    marginBottom: hp(12),
    textTransform: 'uppercase',
  },
  weeklySummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  weeklySummaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: hp(4),
  },
  weeklySummaryValue: {
    color: colors.textPrimary,
    fontSize: fp(18),
    fontWeight: 'bold',
  },
  weeklySummaryLabel: {
    color: colors.textMuted,
    fontSize: fp(9),
    textAlign: 'center',
  },
  weeklySummaryDivider: {
    width: 1,
    height: hp(36),
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
});

export default styles;