// src/screens/HomeScreen.tsx
// Pantalla de inicio de FocusWear con fondo animado, glassmorphism
// y diseño responsive para teléfonos, smartwatches y tablets.

import React, { useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, Alert,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import colors from '../theme/colors';
import styles from './styles/homeScreen.styles';
import AnimatedBackground from '../components/AnimatedBackground';
import GlassCard from '../components/GlassCard';
import { getSessions, getStats } from '../storage/storage';
import { MainTabParamList } from '../types';

// Tipo de navegación para HomeScreen
type HomeNavProp = BottomTabNavigationProp<MainTabParamList, 'Home'>;

/**
 * HomeScreen — Pantalla principal con resumen del día,
 * accesos rápidos y botón para iniciar sesión.
 */
export default function HomeScreen() {
  const navigation = useNavigation<HomeNavProp>();

  // ─── Estado de métricas del día ───────────────────────────────────────
  const [todaySessions, setTodaySessions] = useState(0);
  const [todayMinutes, setTodayMinutes] = useState(0);
  const [totalSessions, setTotalSessions] = useState(0);
  const [completionRate, setCompletionRate] = useState(0);

  // Recargar datos cada vez que la pantalla recibe foco
  useFocusEffect(
    useCallback(() => {
      loadHomeData();
    }, [])
  );

  // Carga las métricas del día y totales desde AsyncStorage
  async function loadHomeData() {
    try {
      const [sessions, stats] = await Promise.all([getSessions(), getStats()]);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      // Filtra solo las sesiones de hoy
      const todayList = sessions.filter((s) => new Date(s.startTime) >= today);

      setTodaySessions(todayList.length);
      setTodayMinutes(
        todayList.reduce((acc, s) => acc + Math.floor(s.actualDuration / 60), 0)
      );
      setTotalSessions(stats.totalSessions);
      setCompletionRate(stats.completionRate);
    } catch (error) {
      console.error('[HomeScreen] Error al cargar datos:', error);
      Alert.alert('Error', 'No se pudieron cargar los datos.');
    }
  }

  // Retorna saludo según la hora del día
  function getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 18) return 'Buenas tardes';
    return 'Buenas noches';
  }

  // Retorna un mensaje motivacional aleatorio
  function getMotivationalMessage(): string {
    const msgs = [
      'Cada sesión cuenta. ¡Tú puedes!',
      'El enfoque es tu superpoder.',
      '25 minutos pueden cambiar tu día.',
      'Pequeños pasos, grandes resultados.',
      'Hoy es un buen día para ser productivo.',
    ];
    return msgs[Math.floor(Math.random() * msgs.length)];
  }

  return (
    <AnimatedBackground intensity="medium">
      <ScrollView style={styles.container} contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        {/* ─── Header con saludo ──────────────────────────────────── */}
        <View style={styles.header}>
          <Text style={styles.greeting}>{getGreeting()} 👋</Text>
          <Text style={styles.appName}>FocusWear</Text>
          <Text style={styles.motivational}>{getMotivationalMessage()}</Text>
        </View>

        {/* ─── Resumen del día ────────────────────────────────────── */}
        <Text style={styles.sectionTitle}>RESUMEN DE HOY</Text>
        <View style={styles.summaryRow}>
          <GlassCard style={styles.summaryCard} glowColor={colors.primary}>
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryGlow }]}>
              <Ionicons name="timer" size={20} color={colors.primaryLight} />
            </View>
            <Text style={styles.summaryNumber}>{todaySessions}</Text>
            <Text style={styles.summaryLabel}>Sesiones</Text>
          </GlassCard>
          <GlassCard style={styles.summaryCard} glowColor={colors.accent}>
            <View style={[styles.iconCircle, { backgroundColor: colors.accentGlow }]}>
              <Ionicons name="time" size={20} color={colors.accentLight} />
            </View>
            <Text style={styles.summaryNumber}>{todayMinutes}</Text>
            <Text style={styles.summaryLabel}>Minutos</Text>
          </GlassCard>
          <GlassCard style={styles.summaryCard} glowColor={colors.success}>
            <View style={[styles.iconCircle, { backgroundColor: colors.successGlow }]}>
              <Ionicons name="trophy" size={20} color={colors.successLight} />
            </View>
            <Text style={styles.summaryNumber}>{completionRate}%</Text>
            <Text style={styles.summaryLabel}>Éxito</Text>
          </GlassCard>
        </View>

        {/* ─── Botón principal ────────────────────────────────────── */}
        <Text style={styles.sectionTitle}>ACCIÓN RÁPIDA</Text>
        <TouchableOpacity activeOpacity={0.85} onPress={() => navigation.navigate('Timer')}>
          <GlassCard style={styles.mainButton} intensity="light" glowColor={colors.primary}>
            <LinearGradient colors={colors.gradientFocus} style={styles.mainButtonInner}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <View style={styles.playIcon}>
                <Ionicons name="play" size={26} color={colors.textPrimary} />
              </View>
              <View style={styles.mainButtonText}>
                <Text style={styles.mainButtonTitle}>Iniciar Sesión</Text>
                <Text style={styles.mainButtonSub}>Temporizador Pomodoro</Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color="rgba(255,255,255,0.6)" />
            </LinearGradient>
          </GlassCard>
        </TouchableOpacity>

        {/* ─── Accesos rápidos ────────────────────────────────────── */}
        <Text style={styles.sectionTitle}>EXPLORAR</Text>
        <View style={styles.quickRow}>
          <TouchableOpacity style={styles.quickFlex} onPress={() => navigation.navigate('History')} activeOpacity={0.8}>
            <GlassCard style={styles.quickCard} glowColor={colors.primaryLight}>
              <View style={[styles.quickIcon, { backgroundColor: colors.primaryGlow }]}>
                <Ionicons name="list" size={24} color={colors.primaryLight} />
              </View>
              <Text style={styles.quickLabel}>Historial</Text>
              <Text style={styles.quickSub}>Ver sesiones</Text>
            </GlassCard>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickFlex} onPress={() => navigation.navigate('Stats')} activeOpacity={0.8}>
            <GlassCard style={styles.quickCard} glowColor={colors.accent}>
              <View style={[styles.quickIcon, { backgroundColor: colors.accentGlow }]}>
                <Ionicons name="bar-chart" size={24} color={colors.accentLight} />
              </View>
              <Text style={styles.quickLabel}>Estadísticas</Text>
              <Text style={styles.quickSub}>Tu progreso</Text>
            </GlassCard>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickFlex} onPress={() => navigation.navigate('Settings')} activeOpacity={0.8}>
            <GlassCard style={styles.quickCard} glowColor={colors.warning}>
              <View style={[styles.quickIcon, { backgroundColor: colors.warningGlow }]}>
                <Ionicons name="settings" size={24} color={colors.warningLight} />
              </View>
              <Text style={styles.quickLabel}>Ajustes</Text>
              <Text style={styles.quickSub}>Configurar</Text>
            </GlassCard>
          </TouchableOpacity>
        </View>

        {/* ─── Total histórico ────────────────────────────────────── */}
        <GlassCard style={styles.totalCard} intensity="light">
          <View style={styles.totalRow}>
            <Ionicons name="flash" size={18} color={colors.warning} />
            <Text style={styles.totalText}>
              Total histórico:{' '}
              <Text style={styles.totalHighlight}>{totalSessions} sesiones</Text>
            </Text>
          </View>
        </GlassCard>
      </ScrollView>
    </AnimatedBackground>
  );
}