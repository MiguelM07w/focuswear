// src/components/AnimatedBackground.tsx
// ─────────────────────────────────────────────────────────────
// FONDO PREMIUM ESTÁTICO RESPONSIVE
// ─────────────────────────────────────────────────────────────
//
// FILOSOFÍA DE DISEÑO
//
// Este fondo fue diseñado para aplicaciones:
//
// • Salud
// • Fitness
// • Productividad
// • Monitoreo
// • Dashboards
//
// donde el contenido debe ser siempre el protagonista.
//
// Por ello:
//
// ✅ Sin animaciones
// ✅ Bajo consumo energético
// ✅ Sin partículas
// ✅ Sin esferas distractoras
// ✅ Sin elementos en el centro
//
// El fondo utiliza únicamente dos grandes curvas:
//
//   1. Curva superior
//   2. Curva inferior
//
// Ambas:
//
// • Son muy altas.
// • Se acercan visualmente al centro.
// • Mantienen un ancho controlado.
// • Poseen extremos más pronunciados.
// • Generan profundidad sin distraer.
//
// VISUALMENTE
//
// ┌──────────────────────────────┐
// │      ╭──────────────╮        │
// │    ╭─╯              ╰─╮      │
// │  ╭─╯                  ╰─╮    │
// │                              │
// │         CONTENIDO            │
// │                              │
// │  ╰─╮                  ╭─╯    │
// │    ╰─╮              ╭─╯      │
// │      ╰──────────────╯        │
// └──────────────────────────────┘
//
// COMPATIBILIDAD
//
// Se mantiene:
//
// intensity?: 'low' | 'medium' | 'high'
//
// para no romper pantallas existentes.
//
// ─────────────────────────────────────────────────────────────

import React from 'react';
import {
  View,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import colors from '../theme/colors';

// ─────────────────────────────────────────────
// PALETA BASE
// ─────────────────────────────────────────────
//
// Tonos oscuros utilizados como base.
// Inspirados en interfaces modernas.
//
// ─────────────────────────────────────────────

const BG_START = '#050816';
const BG_MIDDLE = '#0A1327';
const BG_END = '#111C34';

// ─────────────────────────────────────────────
// PALETA DE ILUMINACIÓN
// ─────────────────────────────────────────────
//
// Los mismos colores utilizados en:
//
// • Aurora UI
// • Apple Health
// • Stripe
// • Linear
//
// Se utilizan con transparencias para
// generar profundidad.
//
// ─────────────────────────────────────────────

const INDIGO = '#6366F1';
const BLUE = '#3B82F6';
const CYAN = '#22D3EE';

// ─────────────────────────────────────────────
// PROPS
// ─────────────────────────────────────────────

interface Props {
  children: React.ReactNode;

  /**
   * Prop heredada para compatibilidad.
   *
   * Actualmente no modifica
   * la apariencia del fondo.
   */
  intensity?: 'low' | 'medium' | 'high';
}

// ─────────────────────────────────────────────
// COMPONENTE PRINCIPAL
// ─────────────────────────────────────────────

export default function AnimatedBackground({
  children,
}: Props) {
  const { width, height } = useWindowDimensions();

  // ─────────────────────────
  // DETECCIÓN DE DISPOSITIVO
  // ─────────────────────────

  const isWatch = width < 250;
  const isTablet = width >= 768;

  // ─────────────────────────
  // ALTURA DE LAS CURVAS
  // ─────────────────────────
  //
  // IMPORTANTE:
  //
  // Se incrementa la altura para que
  // las curvas entren mucho más hacia
  // el centro de la pantalla.
  //
  // No se incrementa el ancho.
  //
  // Esto produce una sensación más
  // elegante y envolvente.
  //
  // ─────────────────────────

  const topHeight = isWatch
    ? height * 0.50
    : isTablet
    ? height * 0.62
    : height * 0.58;

  const bottomHeight = isWatch
    ? height * 0.50
    : isTablet
    ? height * 0.62
    : height * 0.58;

  // ─────────────────────────
  // RADIO DE CURVATURA
  // ─────────────────────────
  //
  // Radios extremadamente altos
  // para conseguir extremos mucho
  // más pronunciados.
  //
  // Cuanto mayor el radio:
  //
  // • Más elegante la curva
  // • Menos apariencia circular
  // • Mejor transición visual
  //
  // ─────────────────────────

  const curveRadius = isWatch
    ? 700
    : isTablet
    ? 2200
    : 1800;

  return (
    <View style={styles.container}>
      {/* ──────────────────────
          CAPA 1
          FONDO BASE
      ────────────────────── */}
      <LinearGradient
        colors={[
          BG_START,
          BG_MIDDLE,
          BG_END,
          BG_START,
        ]}
        locations={[0, 0.3, 0.7, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />

      {/* ──────────────────────
          CAPA 2
          CURVA SUPERIOR

          La curva entra desde arriba
          y se aproxima al centro.
      ────────────────────── */}
      <View
        pointerEvents="none"
        style={[
          styles.topCurveContainer,
          {
            height: topHeight,
          },
        ]}
      >
        <LinearGradient
          colors={[
            `${INDIGO}00`,
            `${INDIGO}85`,
            `${BLUE}75`,
            `${CYAN}35`,
            `${CYAN}00`,
          ]}
          locations={[0, 0.18, 0.45, 0.72, 1]}
          style={[
            styles.topCurve,
            {
              borderBottomLeftRadius: curveRadius,
              borderBottomRightRadius: curveRadius,
            },
          ]}
        />
      </View>

      {/* ──────────────────────
          CAPA 3
          CURVA INFERIOR

          Reflejo de la superior.
      ────────────────────── */}
      <View
        pointerEvents="none"
        style={[
          styles.bottomCurveContainer,
          {
            height: bottomHeight,
          },
        ]}
      >
        <LinearGradient
          colors={[
            `${CYAN}00`,
            `${CYAN}35`,
            `${BLUE}75`,
            `${INDIGO}85`,
            `${INDIGO}00`,
          ]}
          locations={[0, 0.18, 0.45, 0.72, 1]}
          style={[
            styles.bottomCurve,
            {
              borderTopLeftRadius: curveRadius,
              borderTopRightRadius: curveRadius,
            },
          ]}
        />
      </View>

      {/* ──────────────────────
          CAPA 4
          VIÑETA SUPERIOR

          Oscurece la zona superior
          para mejorar el contraste.
      ────────────────────── */}
      <LinearGradient
        pointerEvents="none"
        colors={[
          'rgba(0,0,0,0.55)',
          'transparent',
        ]}
        style={styles.topVignette}
      />

      {/* ──────────────────────
          CAPA 5
          VIÑETA INFERIOR

          Equilibra visualmente
          la composición.
      ────────────────────── */}
      <LinearGradient
        pointerEvents="none"
        colors={[
          'transparent',
          'rgba(0,0,0,0.65)',
        ]}
        style={styles.bottomVignette}
      />

      {/* ──────────────────────
          CAPA 6
          CONTENIDO
      ────────────────────── */}
      <View style={styles.content}>
        {children}
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────
// ESTILOS
// ─────────────────────────────────────────────
//
// IMPORTANTE
//
// Las curvas NO son más anchas.
//
// Solamente:
//
// • Más altas.
// • Más profundas.
// • Más cercanas al centro.
//
// Esto evita que parezcan óvalos
// gigantes y mantiene una estética
// elegante.
//
// ─────────────────────────────────────────────

const styles = StyleSheet.create({
  // Contenedor principal
  container: {
    flex: 1,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },

  // Contenedor del contenido
  content: {
    flex: 1,
  },

  // ─────────────────────────
  // CURVA SUPERIOR
  // ─────────────────────────

  topCurveContainer: {
    position: 'absolute',

    /**
     * Se desplaza hacia arriba para
     * que la curva entre más profundo
     * en la pantalla.
     */
    top: -140,

    /**
     * Mantiene un ancho controlado.
     * No queremos ensanchar la curva.
     */
    left: -15,
    right: -15,
  },

  topCurve: {
    flex: 1,

    opacity: 0.95,
  },

  // ─────────────────────────
  // CURVA INFERIOR
  // ─────────────────────────

  bottomCurveContainer: {
    position: 'absolute',

    /**
     * Reflejo exacto de la superior.
     */
    bottom: -140,

    left: -15,
    right: -15,
  },

  bottomCurve: {
    flex: 1,

    opacity: 0.95,
  },

  // ─────────────────────────
  // SOMBRA SUPERIOR
  // ─────────────────────────

  topVignette: {
    position: 'absolute',

    top: 0,
    left: 0,
    right: 0,

    height: 200,
  },

  // ─────────────────────────
  // SOMBRA INFERIOR
  // ─────────────────────────

  bottomVignette: {
    position: 'absolute',

    bottom: 0,
    left: 0,
    right: 0,

    height: 240,
  },
});