// src/components/GlassCard.tsx
// Tarjeta con efecto glassmorphism

import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import colors from '../theme/colors';

// ─── GlassCard principal ────────────────────────────────────────────────────

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  intensity?: 'light' | 'medium' | 'heavy';
  glowColor?: string;
  noPadding?: boolean;
}

function GlassCard({
  children,
  style,
  intensity = 'medium',
  glowColor,
  noPadding = false,
}: GlassCardProps) {
  const bgColor = {
    light: colors.glass,
    medium: colors.glassMedium,
    heavy: colors.glassHeavy,
  }[intensity];

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: bgColor },
        glowColor && {
          shadowColor: glowColor,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.3,
          shadowRadius: 12,
          elevation: 6,
        },
        noPadding && { padding: 0 },
        style,
      ]}
    >
      <View style={styles.innerBorder} pointerEvents="none" />
      {children}
    </View>
  );
}

// ─── GlassDivider ───────────────────────────────────────────────────────────

function GlassDivider() {
  return <View style={styles.divider} />;
}

// ─── GlassChip ──────────────────────────────────────────────────────────────

function GlassChip({
  children,
  color,
  style,
}: {
  children: React.ReactNode;
  color?: string;
  style?: ViewStyle;
}) {
  return (
    <View
      style={[
        styles.chip,
        color && { borderColor: color + '40' },
        style,
      ]}
    >
      {children}
    </View>
  );
}

// ─── Estilos ────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    overflow: 'hidden',
    position: 'relative',
  },
  innerBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.04)',
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    borderLeftColor: 'rgba(255, 255, 255, 0.06)',
  },
  divider: {
    height: 1,
    backgroundColor: colors.glassBorder,
    marginVertical: 12,
    marginHorizontal: -16,
  },
  chip: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
});

// ─── Exports ────────────────────────────────────────────────────────────────

export default GlassCard;
export { GlassDivider, GlassChip };