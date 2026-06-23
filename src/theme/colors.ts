// src/theme/colors.ts
// Paleta de colores de FocusWear
// Incluye colores para glassmorphism, partículas animadas y fases del Pomodoro

const colors = {
  // ─── Fondos ─────────────────────────────────────────────────────────────────
  background: '#0F172A',      // Fondo principal oscuro (slate-900)
  surface: '#1E293B',         // Superficie elevada (slate-800)
  surfaceLight: '#334155',    // Superficie más clara (slate-700)

  // ─── Glassmorphism (efecto acrílico transparente) ───────────────────────────
  glass: 'rgba(15, 23, 42, 0.55)',        // Glass ligero
  glassBorder: 'rgba(255, 255, 255, 0.08)', // Borde sutil del glass
  glassLight: 'rgba(30, 41, 59, 0.65)',   // Glass medio-ligero
  glassMedium: 'rgba(15, 23, 42, 0.72)',  // Glass medio
  glassHeavy: 'rgba(15, 23, 42, 0.85)',   // Glass pesado (más opaco)

  // ─── Partículas del fondo animado ───────────────────────────────────────────
  particleStart: '#6366F1',   // Violeta (inicio del gradiente)
  particleEnd: '#06B6D4',     // Cian (fin del gradiente)
  particlePink: '#A855F7',    // Rosa-violeta
  particleTeal: '#14B8A6',    // Verde-azulado

  // ─── Primario (violeta-índigo) — Color de enfoque ──────────────────────────
  primary: '#6366F1',
  primaryLight: '#818CF8',
  primaryDark: '#4F46E5',
  primaryGlow: 'rgba(99, 102, 241, 0.35)',

  // ─── Acento (cian) ─────────────────────────────────────────────────────────
  accent: '#06B6D4',
  accentLight: '#22D3EE',
  accentGlow: 'rgba(6, 182, 212, 0.3)',

  // ─── Éxito (verde esmeralda) ───────────────────────────────────────────────
  success: '#10B981',
  successLight: '#34D399',
  successGlow: 'rgba(16, 185, 129, 0.3)',

  // ─── Advertencia (ámbar) ───────────────────────────────────────────────────
  warning: '#F59E0B',
  warningLight: '#FCD34D',
  warningGlow: 'rgba(245, 158, 11, 0.25)',

  // ─── Error (rojo) ──────────────────────────────────────────────────────────
  error: '#EF4444',
  errorLight: '#FCA5A5',
  errorGlow: 'rgba(239, 68, 68, 0.25)',

  // ─── Descanso corto (cian-turquesa) ────────────────────────────────────────
  shortBreak: '#06B6D4',
  shortBreakLight: '#22D3EE',
  shortBreakGlow: 'rgba(6, 182, 212, 0.3)',

  // ─── Descanso largo (verde-teal) ───────────────────────────────────────────
  longBreak: '#14B8A6',
  longBreakLight: '#2DD4BF',
  longBreakGlow: 'rgba(20, 184, 166, 0.3)',

  // ─── Textos ────────────────────────────────────────────────────────────────
  textPrimary: '#F8FAFC',     // Texto principal (blanco cálido)
  textSecondary: '#94A3B8',   // Texto secundario (gris azulado)
  textMuted: '#475569',       // Texto apagado (gris oscuro)

  // ─── Bordes ────────────────────────────────────────────────────────────────
  border: 'rgba(255, 255, 255, 0.06)',
  borderLight: 'rgba(255, 255, 255, 0.1)',

  // ─── Gradientes ────────────────────────────────────────────────────────────
  // Gradiente para fase de enfoque
  gradientFocus: ['#4F46E5', '#7C3AED'] as [string, string],
  // Gradiente para descanso corto
  gradientShortBreak: ['#0891B2', '#06B6D4'] as [string, string],
  // Gradiente para descanso largo
  gradientLongBreak: ['#0D9488', '#14B8A6'] as [string, string],
  // Gradiente de éxito
  gradientSuccess: ['#059669', '#10B981'] as [string, string],
  // Gradiente del fondo
  gradientBg: ['#0F172A', '#1a1040', '#0F172A'] as [string, string, string],
  // Gradientes de partículas
  gradientParticle1: ['#6366F1', '#A855F7'] as [string, string],
  gradientParticle2: ['#06B6D4', '#14B8A6'] as [string, string],
  gradientParticle3: ['#8B5CF6', '#EC4899'] as [string, string],

  // ─── Alias de compatibilidad ───────────────────────────────────────────────
  // (mantiene compatibilidad con código existente)
  break: '#06B6D4',
  gradientBreak: ['#0891B2', '#06B6D4'] as [string, string],
};

export default colors;