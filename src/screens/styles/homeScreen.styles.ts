// src/screens/styles/homeScreen.styles.ts
// Estilos separados para HomeScreen
// Responsive: se adapta a teléfonos, smartwatches y tablets

import { StyleSheet, Platform } from 'react-native';
import colors from '../../theme/colors';
import { wp, hp, fp, responsive, TAB_BAR_BOTTOM_PADDING } from '../../theme/responsive';

/**
 * Genera los estilos de HomeScreen con valores responsive
 * Se exporta como función para que las dimensiones se calculen correctamente
 */
const styles = StyleSheet.create({
  // ─── Contenedor principal ─────────────────────────────────────────────
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: TAB_BAR_BOTTOM_PADDING + 10,
  },

  // ─── Header con saludo y nombre de la app ─────────────────────────────
  header: {
    alignItems: 'center',
    paddingTop: hp(20),
    paddingBottom: hp(24),
    paddingHorizontal: wp(20),
  },
  greeting: {
    color: colors.textSecondary,
    fontSize: fp(14),
    marginBottom: hp(4),
  },
  appName: {
    color: colors.textPrimary,
    fontSize: fp(32),
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  motivational: {
    color: colors.textMuted,
    fontSize: fp(13),
    marginTop: hp(6),
    textAlign: 'center',
    fontStyle: 'italic',
  },

  // ─── Títulos de sección ───────────────────────────────────────────────
  sectionTitle: {
    color: colors.textMuted,
    fontSize: fp(11),
    fontWeight: '700',
    letterSpacing: 2,
    paddingHorizontal: wp(20),
    marginTop: hp(20),
    marginBottom: hp(12),
  },

  // ─── Resumen del día (3 tarjetas en fila) ─────────────────────────────
  summaryRow: {
    flexDirection: 'row',
    paddingHorizontal: wp(16),
    gap: wp(10),
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
    gap: hp(8),
    paddingVertical: hp(18),
  },
  iconCircle: {
    width: wp(40),
    height: wp(40),
    borderRadius: wp(20),
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryNumber: {
    color: colors.textPrimary,
    fontSize: fp(24),
    fontWeight: 'bold',
  },
  summaryLabel: {
    color: colors.textSecondary,
    fontSize: fp(11),
    fontWeight: '500',
  },

  // ─── Botón principal "Iniciar Sesión" ─────────────────────────────────
  mainButton: {
    marginHorizontal: wp(16),
    padding: 0,
    overflow: 'hidden',
  },
  mainButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: wp(20),
    gap: wp(16),
  },
  playIcon: {
    width: wp(48),
    height: wp(48),
    borderRadius: wp(24),
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainButtonText: {
    flex: 1,
  },
  mainButtonTitle: {
    color: colors.textPrimary,
    fontSize: fp(17),
    fontWeight: 'bold',
  },
  mainButtonSub: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: fp(12),
    marginTop: hp(2),
  },

  // ─── Accesos rápidos (3 tarjetas: Historial, Stats, Ajustes) ─────────
  quickRow: {
    flexDirection: 'row',
    paddingHorizontal: wp(16),
    gap: wp(10),
  },
  quickFlex: {
    flex: 1,
  },
  quickCard: {
    alignItems: 'center',
    gap: hp(8),
    paddingVertical: hp(20),
  },
  quickIcon: {
    width: wp(44),
    height: wp(44),
    borderRadius: wp(14),
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {
    color: colors.textPrimary,
    fontSize: fp(12),
    fontWeight: '600',
  },
  quickSub: {
    color: colors.textMuted,
    fontSize: fp(10),
  },

  // ─── Tarjeta de total histórico ───────────────────────────────────────
  totalCard: {
    marginHorizontal: wp(16),
    marginTop: hp(16),
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(8),
  },
  totalText: {
    color: colors.textSecondary,
    fontSize: fp(13),
  },
  totalHighlight: {
    color: colors.primary,
    fontWeight: 'bold',
  },
});

export default styles;
