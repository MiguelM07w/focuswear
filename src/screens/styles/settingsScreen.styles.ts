// src/screens/styles/settingsScreen.styles.ts
// Estilos separados para SettingsScreen
// Responsive: se adapta a teléfonos, smartwatches y tablets
// Incluye estilos para la fila de configuración (SettingRow)

import { StyleSheet, Platform } from 'react-native';
import colors from '../../theme/colors';
import { wp, hp, fp, TAB_BAR_BOTTOM_PADDING } from '../../theme/responsive';

// ─── Estilos de la fila de configuración (SettingRow) ───────────────────────
export const rowStyles = StyleSheet.create({
  // Contenedor de cada fila
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: hp(10),
    gap: wp(10),
  },
  // Ícono circular a la izquierda de cada opción
  iconContainer: {
    width: wp(32),
    height: wp(32),
    borderRadius: wp(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Contenedor del texto (nombre + subtítulo)
  labelContainer: {
    flex: 1,
  },
  // Nombre principal de la opción
  label: {
    color: colors.textPrimary,
    fontSize: fp(13),
    fontWeight: '500',
  },
  // Subtítulo descriptivo
  sublabel: {
    color: colors.textMuted,
    fontSize: fp(10),
    marginTop: hp(1),
  },
});

// ─── Estilos principales del SettingsScreen ─────────────────────────────────
const styles = StyleSheet.create({
  // Contenedor con scroll
  container: {
    flex: 1,
  },
  // Contenido del scroll con padding para el tab bar
  content: {
    padding: wp(16),
    paddingBottom: TAB_BAR_BOTTOM_PADDING + 40,
  },
  // Estado de carga centrado
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ─── Título de sección ────────────────────────────────────────────────
  sectionTitle: {
    color: colors.textMuted,
    fontSize: fp(11),
    fontWeight: '700',
    letterSpacing: 2,
    marginTop: hp(14),
    marginBottom: hp(10),
  },

  // ─── Input numérico (para minutos/sesiones) ──────────────────────────
  input: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    color: colors.textPrimary,
    borderRadius: wp(10),
    paddingHorizontal: wp(12),
    paddingVertical: hp(8),
    fontSize: fp(15),
    fontWeight: '700',
    textAlign: 'center',
    minWidth: wp(58),
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },

  // ─── Botón principal "Guardar configuración" ──────────────────────────
  saveBtn: {
    borderRadius: wp(16),
    overflow: 'hidden',
    marginTop: hp(18),
  },
  saveBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(10),
    paddingVertical: hp(16),
  },
  saveBtnText: {
    color: colors.textPrimary,
    fontSize: fp(14),
    fontWeight: 'bold',
  },

  // ─── Botón "Restaurar valores por defecto" ────────────────────────────
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(6),
    paddingVertical: hp(12),
    marginTop: hp(4),
  },
  resetBtnText: {
    color: colors.textSecondary,
    fontSize: fp(12),
  },

  // ─── Tarjeta de información de la app ─────────────────────────────────
  appInfoCard: {
    marginTop: hp(14),
    alignItems: 'center',
    gap: hp(3),
    paddingVertical: hp(14),
  },
  appInfoTitle: {
    color: colors.textPrimary,
    fontSize: fp(13),
    fontWeight: 'bold',
    marginBottom: hp(2),
  },
  appInfoText: {
    color: colors.textMuted,
    fontSize: fp(10),
  },
});

export default styles;
