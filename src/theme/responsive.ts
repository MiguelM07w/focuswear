// src/theme/responsive.ts
// Utilidades de diseño responsive para FocusWear
// Soporta teléfonos, smartwatches y tablets con breakpoints adaptativos

import { Dimensions, PixelRatio, Platform } from 'react-native';

// ─── Dimensiones base de referencia (iPhone 14) ─────────────────────────────
const BASE_WIDTH = 390;
const BASE_HEIGHT = 844;

// ─── Obtener dimensiones actuales del dispositivo ───────────────────────────
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ─── Breakpoints de dispositivo ─────────────────────────────────────────────
// Watch: pantallas muy pequeñas (< 200dp de ancho)
// Phone: pantallas estándar de teléfono (200-600dp)
// Tablet: pantallas grandes (> 600dp)
export const DeviceType = {
  WATCH: 'watch',
  PHONE: 'phone',
  TABLET: 'tablet',
} as const;

export type DeviceTypeValue = (typeof DeviceType)[keyof typeof DeviceType];

/**
 * Detecta el tipo de dispositivo basándose en el ancho de pantalla
 * @returns Tipo de dispositivo: 'watch', 'phone' o 'tablet'
 */
export function getDeviceType(): DeviceTypeValue {
  if (SCREEN_WIDTH < 200) return DeviceType.WATCH;
  if (SCREEN_WIDTH > 600) return DeviceType.TABLET;
  return DeviceType.PHONE;
}

/** Indica si el dispositivo es un smartwatch */
export function isWatch(): boolean {
  return getDeviceType() === DeviceType.WATCH;
}

/** Indica si el dispositivo es un teléfono */
export function isPhone(): boolean {
  return getDeviceType() === DeviceType.PHONE;
}

/** Indica si el dispositivo es una tablet */
export function isTablet(): boolean {
  return getDeviceType() === DeviceType.TABLET;
}

/**
 * Escala un valor de ancho proporcionalmente al tamaño de pantalla
 * Basado en el ancho de referencia (390dp - iPhone 14)
 * @param size - Tamaño en dp del diseño base
 * @returns Tamaño escalado proporcionalmente
 */
export function wp(size: number): number {
  const scale = SCREEN_WIDTH / BASE_WIDTH;
  const newSize = size * scale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
}

/**
 * Escala un valor de alto proporcionalmente al tamaño de pantalla
 * Basado en el alto de referencia (844dp - iPhone 14)
 * @param size - Tamaño en dp del diseño base
 * @returns Tamaño escalado proporcionalmente
 */
export function hp(size: number): number {
  const scale = SCREEN_HEIGHT / BASE_HEIGHT;
  const newSize = size * scale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
}

/**
 * Escala un tamaño de fuente proporcionalmente con un factor moderado
 * Usa una escala más conservadora para evitar fuentes demasiado grandes en tablets
 * @param size - Tamaño de fuente base en dp
 * @returns Tamaño de fuente escalado
 */
export function fp(size: number): number {
  const scale = SCREEN_WIDTH / BASE_WIDTH;
  // Factor de moderación: no escalar tanto en pantallas grandes
  const moderatedScale = scale > 1 ? 1 + (scale - 1) * 0.5 : scale;
  const newSize = size * moderatedScale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
}

/**
 * Retorna un valor diferente según el tipo de dispositivo
 * Útil para valores que cambian drásticamente entre dispositivos
 * @param watch - Valor para smartwatch
 * @param phone - Valor para teléfono
 * @param tablet - Valor para tablet
 * @returns El valor correspondiente al dispositivo actual
 */
export function responsive<T>(watch: T, phone: T, tablet: T): T {
  const type = getDeviceType();
  switch (type) {
    case DeviceType.WATCH:
      return watch;
    case DeviceType.TABLET:
      return tablet;
    default:
      return phone;
  }
}

// ─── Constantes exportadas ──────────────────────────────────────────────────
export const SCREEN_W = SCREEN_WIDTH;
export const SCREEN_H = SCREEN_HEIGHT;

/** Padding horizontal base adaptado al dispositivo */
export const HORIZONTAL_PADDING = responsive(8, 16, 24);

/** Padding inferior para el tab bar según plataforma */
export const TAB_BAR_BOTTOM_PADDING =
  Platform.OS === 'ios'
    ? responsive(60, 90, 100)
    : responsive(50, 70, 80);
