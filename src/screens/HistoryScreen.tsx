// src/screens/HistoryScreen.tsx
// Historial de sesiones con fondo animado, glassmorphism y estilos responsive.

import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Alert, ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import colors from '../theme/colors';
import styles from './styles/historyScreen.styles';
import AnimatedBackground from '../components/AnimatedBackground';
import GlassCard, { GlassChip } from '../components/GlassCard';
import { getSessions, deleteSession, clearSessions } from '../storage/storage';
import { FocusSession } from '../types';

export default function HistoryScreen() {
  const [sessions, setSessions] = useState<FocusSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cargar historial cada vez que la pantalla recibe foco
  useFocusEffect(useCallback(() => { loadHistory(); }, []));

  async function loadHistory() {
    try {
      setLoading(true); setError(null);
      const data = await getSessions();
      setSessions(data);
    } catch { setError('No se pudo cargar el historial.'); }
    finally { setLoading(false); }
  }

  // Elimina una sesión individual con confirmación
  async function handleDeleteSession(id: string, label: string) {
    Alert.alert('Eliminar sesión', `¿Eliminar "${label}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => {
        try {
          const ok = await deleteSession(id);
          if (!ok) throw new Error('Error');
          setSessions((prev) => prev.filter((s) => s.id !== id));
        } catch { Alert.alert('Error', 'No se pudo eliminar.'); }
      }},
    ]);
  }

  // Elimina todo el historial con confirmación
  async function handleClearAll() {
    if (sessions.length === 0) { Alert.alert('Sin historial', 'No hay sesiones.'); return; }
    Alert.alert('Borrar todo', `¿Eliminar ${sessions.length} sesiones?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Borrar todo', style: 'destructive', onPress: async () => {
        try { await clearSessions(); setSessions([]); }
        catch { Alert.alert('Error', 'No se pudo borrar.'); }
      }},
    ]);
  }

  // Formatea fecha ISO a formato legible en español
  function formatDate(isoString: string): string {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('es-MX', {
        weekday: 'short', day: 'numeric', month: 'short',
        hour: '2-digit', minute: '2-digit',
      });
    } catch { return 'Fecha no disponible'; }
  }

  // Formatea duración en segundos a string legible
  function formatDuration(seconds: number): string {
    const m = Math.floor(seconds / 60); const s = seconds % 60;
    if (m === 0) return `${s}s`;
    if (s === 0) return `${m}m`;
    return `${m}m ${s}s`;
  }

  // Renderiza cada tarjeta de sesión
  function renderSession({ item }: { item: FocusSession }) {
    const isCompleted = item.completed;
    const percent = Math.min(Math.round((item.actualDuration / (item.plannedDuration * 60)) * 100), 100);
    return (
      <GlassCard style={styles.sessionCard} intensity="medium"
        glowColor={isCompleted ? colors.success : colors.warning}>
        <View style={styles.sessionHeader}>
          <View style={styles.sessionLeft}>
            <View style={[styles.statusDot,
              { backgroundColor: isCompleted ? colors.success : colors.warning },
              { shadowColor: isCompleted ? colors.success : colors.warning,
                shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.6, shadowRadius: 6, elevation: 4 }
            ]} />
            <View>
              <Text style={styles.sessionLabel}>{item.label}</Text>
              <Text style={styles.sessionDate}>{formatDate(item.startTime)}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDeleteSession(item.id, item.label)}>
            <Ionicons name="trash-outline" size={16} color={colors.error} />
          </TouchableOpacity>
        </View>
        <View style={styles.chipsRow}>
          <GlassChip color={colors.accent}>
            <Ionicons name="time-outline" size={11} color={colors.accentLight} />
            <Text style={styles.chipText}>{formatDuration(item.actualDuration)}</Text>
          </GlassChip>
          <GlassChip color={isCompleted ? colors.success : colors.warning}>
            <Ionicons name={isCompleted ? 'checkmark-circle' : 'alert-circle'} size={11}
              color={isCompleted ? colors.successLight : colors.warningLight} />
            <Text style={[styles.chipText, { color: isCompleted ? colors.successLight : colors.warningLight }]}>
              {percent}%
            </Text>
          </GlassChip>
          <GlassChip color={colors.primary}>
            <Ionicons name="flag-outline" size={11} color={colors.textMuted} />
            <Text style={styles.chipText}>{item.plannedDuration}m plan</Text>
          </GlassChip>
        </View>
      </GlassCard>
    );
  }

  return (
    <AnimatedBackground intensity="low">
      <View style={styles.container}>
        {/* Header */}
        <GlassCard style={styles.header} intensity="heavy" noPadding>
          <View style={styles.headerInner}>
            <Text style={styles.headerSubtitle}>{sessions.length} sesiones registradas</Text>
            <TouchableOpacity onPress={handleClearAll} style={styles.clearBtn}>
              <Ionicons name="trash" size={14} color={colors.error} />
              <Text style={styles.clearBtnText}>Borrar todo</Text>
            </TouchableOpacity>
          </View>
        </GlassCard>
        {/* Loading */}
        {loading && (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.centeredText}>Cargando historial...</Text>
          </View>
        )}
        {/* Error */}
        {!loading && error && (
          <View style={styles.centered}>
            <GlassCard style={styles.errorCard} glowColor={colors.error}>
              <Ionicons name="alert-circle" size={42} color={colors.error} />
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity style={styles.retryBtn} onPress={loadHistory}>
                <Text style={styles.retryText}>Reintentar</Text>
              </TouchableOpacity>
            </GlassCard>
          </View>
        )}
        {/* Vacío */}
        {!loading && !error && sessions.length === 0 && (
          <View style={styles.centered}>
            <GlassCard style={styles.emptyCard}>
              <Ionicons name="timer-outline" size={56} color={colors.textMuted} />
              <Text style={styles.emptyTitle}>Sin sesiones</Text>
              <Text style={styles.emptySubtitle}>Completa tu primera sesión para verla aquí.</Text>
            </GlassCard>
          </View>
        )}
        {/* Lista */}
        {!loading && !error && sessions.length > 0 && (
          <FlatList data={sessions} keyExtractor={(item) => item.id} renderItem={renderSession}
            contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => <View style={{ height: 10 }} />} />
        )}
      </View>
    </AnimatedBackground>
  );
}