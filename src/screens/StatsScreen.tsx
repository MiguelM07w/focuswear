// src/screens/StatsScreen.tsx
// Estadísticas con gráfica de barras, gráfica de líneas,
// indicador de racha, métricas detalladas y estilos responsive.

import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { BarChart, LineChart, ContributionGraph } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';

import colors from '../theme/colors';
import styles from './styles/statsScreen.styles';
import AnimatedBackground from '../components/AnimatedBackground';
import GlassCard from '../components/GlassCard';
import { getStats } from '../storage/storage';
import { SCREEN_W } from '../theme/responsive';

export default function StatsScreen() {
  // ─── Estado de estadísticas ───────────────────────────────────────────
  const [stats, setStats] = useState({
    totalSessions: 0,
    completedSessions: 0,
    totalMinutes: 0,
    completionRate: 0,
    last7Days: [] as { label: string; count: number; minutes: number }[],
  });
  const [loading, setLoading] = useState(true);

  // Recargar estadísticas cada vez que la pantalla recibe foco
  useFocusEffect(useCallback(() => { loadStats(); }, []));

  async function loadStats() {
    try {
      setLoading(true);
      const data = await getStats();
      setStats(data);
    } catch {
      Alert.alert('Error', 'No se pudieron cargar las estadísticas.');
    } finally {
      setLoading(false);
    }
  }

  // ─── Cálculos adicionales ─────────────────────────────────────────────

  /**
   * Calcula la racha actual (días consecutivos con al menos 1 sesión)
   */
  function getCurrentStreak(): number {
    if (stats.last7Days.length === 0) return 0;
    let streak = 0;
    // Recorrer desde hoy hacia atrás
    for (let i = stats.last7Days.length - 1; i >= 0; i--) {
      if (stats.last7Days[i].count > 0) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  }

  /**
   * Calcula el mejor día de la semana
   */
  function getBestDay(): { label: string; minutes: number } {
    if (stats.last7Days.length === 0) return { label: '-', minutes: 0 };
    return stats.last7Days.reduce((best, day) =>
      day.minutes > best.minutes ? day : best
    , stats.last7Days[0]);
  }

  /**
   * Calcula el promedio diario de minutos
   */
  function getDailyAverage(): number {
    if (stats.last7Days.length === 0) return 0;
    const totalMin = stats.last7Days.reduce((acc, d) => acc + d.minutes, 0);
    const activeDays = stats.last7Days.filter((d) => d.count > 0).length;
    return activeDays > 0 ? Math.round(totalMin / activeDays) : 0;
  }

  /**
   * Calcula el promedio de duración por sesión
   */
  function getAvgSessionDuration(): number {
    if (stats.totalSessions === 0) return 0;
    return Math.round(stats.totalMinutes / stats.totalSessions);
  }

  const currentStreak = getCurrentStreak();
  const bestDay = getBestDay();
  const dailyAverage = getDailyAverage();
  const avgSession = getAvgSessionDuration();

  // ─── Datos para gráfica de barras ─────────────────────────────────────
  const barChartData = {
    labels: stats.last7Days.map((d) => d.label),
    datasets: [{
      data: stats.last7Days.length > 0
        ? stats.last7Days.map((d) => d.minutes)
        : [0, 0, 0, 0, 0, 0, 0],
    }],
  };

  // ─── Datos para gráfica de líneas (sesiones por día) ──────────────────
  const lineChartData = {
    labels: stats.last7Days.map((d) => d.label),
    datasets: [
      {
        data: stats.last7Days.length > 0
          ? stats.last7Days.map((d) => d.count)
          : [0, 0, 0, 0, 0, 0, 0],
        color: (opacity = 1) => `rgba(6, 182, 212, ${opacity})`,
        strokeWidth: 2,
      },
    ],
    legend: ['Sesiones completadas'],
  };

  // ─── Configuración de gráfica de barras ───────────────────────────────
  const barChartConfig = {
    backgroundColor: 'transparent',
    backgroundGradientFrom: 'rgba(15, 23, 42, 0)',
    backgroundGradientTo: 'rgba(15, 23, 42, 0)',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(99, 102, 241, ${opacity})`,
    labelColor: () => colors.textSecondary,
    barPercentage: 0.55,
    propsForBackgroundLines: { stroke: 'rgba(255,255,255,0.04)' },
  };

  // ─── Configuración de gráfica de líneas ───────────────────────────────
  const lineChartConfig = {
    backgroundColor: 'transparent',
    backgroundGradientFrom: 'rgba(15, 23, 42, 0)',
    backgroundGradientTo: 'rgba(15, 23, 42, 0)',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(6, 182, 212, ${opacity})`,
    labelColor: () => colors.textSecondary,
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: colors.accent,
    },
    propsForBackgroundLines: { stroke: 'rgba(255,255,255,0.04)' },
  };

  // ─── Loading ──────────────────────────────────────────────────────────
  if (loading) {
    return (
      <AnimatedBackground intensity="low">
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Calculando...</Text>
        </View>
      </AnimatedBackground>
    );
  }

  // ─── Render ───────────────────────────────────────────────────────────
  return (
    <AnimatedBackground intensity="low">
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ═══ MÉTRICAS PRINCIPALES ══════════════════════════════════ */}
        <Text style={styles.sectionTitle}>RESUMEN GENERAL</Text>
        <View style={styles.cardsGrid}>
          <GlassCard style={styles.statCard} glowColor={colors.primary}>
            <View style={[styles.statIcon, { backgroundColor: colors.primaryGlow }]}>
              <Ionicons name="timer" size={18} color={colors.primaryLight} />
            </View>
            <Text style={styles.statNumber}>{stats.totalSessions}</Text>
            <Text style={styles.statLabel}>Total sesiones</Text>
          </GlassCard>

          <GlassCard style={styles.statCard} glowColor={colors.success}>
            <View style={[styles.statIcon, { backgroundColor: colors.successGlow }]}>
              <Ionicons name="checkmark-circle" size={18} color={colors.successLight} />
            </View>
            <Text style={styles.statNumber}>{stats.completedSessions}</Text>
            <Text style={styles.statLabel}>Completadas</Text>
          </GlassCard>

          <GlassCard style={styles.statCard} glowColor={colors.warning}>
            <View style={[styles.statIcon, { backgroundColor: colors.warningGlow }]}>
              <Ionicons name="time" size={18} color={colors.warningLight} />
            </View>
            <Text style={styles.statNumber}>{stats.totalMinutes}</Text>
            <Text style={styles.statLabel}>Minutos totales</Text>
          </GlassCard>

          <GlassCard style={styles.statCard} glowColor={colors.accent}>
            <View style={[styles.statIcon, { backgroundColor: colors.accentGlow }]}>
              <Ionicons name="trophy" size={18} color={colors.accentLight} />
            </View>
            <Text style={styles.statNumber}>{stats.completionRate}%</Text>
            <Text style={styles.statLabel}>Tasa de éxito</Text>
          </GlassCard>
        </View>

        {/* ═══ RACHA Y PROMEDIOS ═════════════════════════════════════ */}
        <Text style={styles.sectionTitle}>RENDIMIENTO</Text>
        
        {/* Primera fila con margen inferior aumentado */}
        <View style={[styles.cardsGrid, { marginBottom: 12 }]}>
          <GlassCard style={styles.streakCard} glowColor={colors.warning}>
            <View style={styles.streakRow}>
              <Ionicons name="flame" size={22} color={colors.warning} />
              <View style={styles.streakInfo}>
                <Text style={styles.streakNumber}>{currentStreak}</Text>
                <Text style={styles.streakLabel}>
                  {currentStreak === 1 ? 'día de racha' : 'días de racha'}
                </Text>
              </View>
            </View>
          </GlassCard>

          <GlassCard style={styles.streakCard} glowColor={colors.accent}>
            <View style={styles.streakRow}>
              <Ionicons name="trending-up" size={22} color={colors.accent} />
              <View style={styles.streakInfo}>
                <Text style={styles.streakNumber}>{dailyAverage}</Text>
                <Text style={styles.streakLabel}>min/día promedio</Text>
              </View>
            </View>
          </GlassCard>
        </View>

        {/* Segunda fila */}
        <View style={styles.cardsGrid}>
          <GlassCard style={styles.streakCard} glowColor={colors.success}>
            <View style={styles.streakRow}>
              <Ionicons name="star" size={22} color={colors.success} />
              <View style={styles.streakInfo}>
                <Text style={styles.streakNumber}>{bestDay.label}</Text>
                <Text style={styles.streakLabel}>
                  mejor día ({bestDay.minutes}m)
                </Text>
              </View>
            </View>
          </GlassCard>

          <GlassCard style={styles.streakCard} glowColor={colors.primary}>
            <View style={styles.streakRow}>
              <Ionicons name="hourglass" size={22} color={colors.primaryLight} />
              <View style={styles.streakInfo}>
                <Text style={styles.streakNumber}>{avgSession}</Text>
                <Text style={styles.streakLabel}>min/sesión prom.</Text>
              </View>
            </View>
          </GlassCard>
        </View>

        {/* ═══ GRÁFICA DE BARRAS (Minutos por día) ═══════════════════ */}
        <Text style={styles.sectionTitle}>MINUTOS POR DÍA</Text>
        {stats.totalSessions === 0 ? (
          <GlassCard style={styles.emptyChart}>
            <Ionicons name="bar-chart-outline" size={38} color={colors.textMuted} />
            <Text style={styles.emptyChartText}>
              Completa tu primera sesión para ver estadísticas.
            </Text>
          </GlassCard>
        ) : (
          <GlassCard style={styles.chartCard} noPadding>
            <View style={styles.chartInner}>
              <BarChart
                data={barChartData}
                width={SCREEN_W - 40}
                height={180}
                chartConfig={barChartConfig}
                style={styles.chart}
                showValuesOnTopOfBars
                fromZero
                yAxisLabel=""
                yAxisSuffix="m"
              />
            </View>
          </GlassCard>
        )}

        {/* ═══ GRÁFICA DE LÍNEAS (Sesiones por día) ══════════════════ */}
        {stats.totalSessions > 0 && (
          <>
            <Text style={styles.sectionTitle}>SESIONES POR DÍA</Text>
            <GlassCard style={styles.chartCard} noPadding>
              <View style={styles.chartInner}>
                <LineChart
                  data={lineChartData}
                  width={SCREEN_W - 40}
                  height={180}
                  chartConfig={lineChartConfig}
                  style={styles.chart}
                  bezier
                  fromZero
                  yAxisSuffix=""
                  yAxisLabel=""
                  withInnerLines={true}
                  withOuterLines={false}
                  withVerticalLines={false}
                  withHorizontalLines={true}
                  withDots={true}
                  withShadow={true}
                />
              </View>
            </GlassCard>
          </>
        )}

        {/* ═══ DETALLE POR DÍA ═══════════════════════════════════════ */}
        {stats.totalSessions > 0 && (
          <>
            <Text style={styles.sectionTitle}>DETALLE POR DÍA</Text>
            <GlassCard>
              {stats.last7Days.map((day, index) => {
                const maxMin = Math.max(
                  ...stats.last7Days.map((d) => d.minutes), 1
                );
                const barWidth = (day.minutes / maxMin) * 100;

                return (
                  <View key={index}>
                    <View style={styles.dayRow}>
                      {/* Indicador de actividad */}
                      <View
                        style={[
                          styles.dayIndicator,
                          {
                            backgroundColor: day.count > 0
                              ? colors.success
                              : 'rgba(255,255,255,0.08)',
                          },
                        ]}
                      />

                      {/* Nombre del día */}
                      <Text style={[
                        styles.dayLabel,
                        day.count > 0 && styles.dayLabelActive,
                      ]}>
                        {day.label}
                      </Text>

                      {/* Barra de progreso */}
                      <View style={styles.dayBarBg}>
                        <View
                          style={[
                            styles.dayBarFill,
                            {
                              width: `${barWidth}%`,
                              backgroundColor: day.count > 0
                                ? colors.primary
                                : 'transparent',
                            },
                          ]}
                        />
                      </View>

                      {/* Datos numéricos */}
                      <View style={styles.dayData}>
                        <Text style={[
                          styles.dayMinutes,
                          day.count > 0 && styles.dayMinutesActive,
                        ]}>
                          {day.minutes}m
                        </Text>
                        <Text style={styles.dayCount}>
                          {day.count} {day.count === 1 ? 'ses.' : 'ses.'}
                        </Text>
                      </View>
                    </View>
                    {index < stats.last7Days.length - 1 && (
                      <View style={styles.dayDivider} />
                    )}
                  </View>
                );
              })}
            </GlassCard>

            {/* ─── Resumen semanal ──────────────────────────────────── */}
            <GlassCard style={styles.weeklySummaryCard}>
              <Text style={styles.weeklySummaryTitle}>Resumen semanal</Text>
              <View style={styles.weeklySummaryRow}>
                <View style={styles.weeklySummaryItem}>
                  <Ionicons name="calendar-outline" size={16} color={colors.primary} />
                  <Text style={styles.weeklySummaryValue}>
                    {stats.last7Days.filter((d) => d.count > 0).length}/7
                  </Text>
                  <Text style={styles.weeklySummaryLabel}>días activos</Text>
                </View>
                <View style={styles.weeklySummaryDivider} />
                <View style={styles.weeklySummaryItem}>
                  <Ionicons name="time-outline" size={16} color={colors.accent} />
                  <Text style={styles.weeklySummaryValue}>
                    {stats.last7Days.reduce((acc, d) => acc + d.minutes, 0)}
                  </Text>
                  <Text style={styles.weeklySummaryLabel}>min totales</Text>
                </View>
                <View style={styles.weeklySummaryDivider} />
                <View style={styles.weeklySummaryItem}>
                  <Ionicons name="pulse-outline" size={16} color={colors.success} />
                  <Text style={styles.weeklySummaryValue}>
                    {stats.last7Days.reduce((acc, d) => acc + d.count, 0)}
                  </Text>
                  <Text style={styles.weeklySummaryLabel}>sesiones</Text>
                </View>
              </View>
            </GlassCard>
          </>
        )}
      </ScrollView>
    </AnimatedBackground>
  );
}