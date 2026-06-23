// src/screens/SettingsScreen.tsx
// Configuración de FocusWear con guardado inmediato de toggles,
// sesiones por ciclo, notificaciones y estilos responsive extraídos.

import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Alert,
  Switch, TextInput, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import colors from '../theme/colors';
import styles from './styles/settingsScreen.styles';
import { rowStyles } from './styles/settingsScreen.styles';
import AnimatedBackground from '../components/AnimatedBackground';
import GlassCard, { GlassDivider } from '../components/GlassCard';
import { getSettings, saveSettings, DEFAULT_SETTINGS } from '../storage/storage';
import { requestNotificationPermissions, hasNotificationPermissions } from '../services/notifications';
import { AppSettings } from '../types';

export default function SettingsScreen() {
  // ─── Estado local ─────────────────────────────────────────────────────
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [focusInput, setFocusInput] = useState('25');
  const [shortBreakInput, setShortBreakInput] = useState('5');
  const [longBreakInput, setLongBreakInput] = useState('15');
  const [sessionsInput, setSessionsInput] = useState('4');

  // ─── Cargar configuración al enfocar la pantalla ──────────────────────
  useFocusEffect(
    useCallback(() => {
      loadSettings();
    }, [])
  );

  // Carga la configuración guardada desde AsyncStorage
  async function loadSettings() {
    try {
      setLoading(true);
      const s = await getSettings();
      setSettings(s);
      setFocusInput(s.focusDuration.toString());
      setShortBreakInput(s.shortBreakDuration.toString());
      setLongBreakInput(s.longBreakDuration.toString());
      setSessionsInput(s.sessionsPerCycle.toString());
    } catch {
      Alert.alert('Error', 'No se pudo cargar la configuración.');
    } finally {
      setLoading(false);
    }
  }

  // Valida los valores numéricos antes de guardar
  function validateSettings(): string | null {
    const focus = parseInt(focusInput, 10);
    const shortBreak = parseInt(shortBreakInput, 10);
    const longBreak = parseInt(longBreakInput, 10);
    const sessions = parseInt(sessionsInput, 10);
    if (isNaN(focus) || isNaN(shortBreak) || isNaN(longBreak) || isNaN(sessions))
      return 'Todos los campos deben ser números.';
    if (focus < 1 || focus > 120) return 'Enfoque: entre 1 y 120 min.';
    if (shortBreak < 1 || shortBreak > 30) return 'Descanso corto: entre 1 y 30 min.';
    if (longBreak < 5 || longBreak > 60) return 'Descanso largo: entre 5 y 60 min.';
    if (shortBreak >= longBreak) return 'Descanso largo debe ser mayor al corto.';
    if (sessions < 1 || sessions > 10) return 'Sesiones: entre 1 y 10.';
    return null;
  }

  // Guarda toda la configuración (valores numéricos + toggles)
  async function handleSave() {
    const err = validateSettings();
    if (err) { Alert.alert('Configuración inválida', err); return; }
    try {
      setSaving(true);
      const newSettings: AppSettings = {
        ...settings,
        focusDuration: parseInt(focusInput, 10),
        shortBreakDuration: parseInt(shortBreakInput, 10),
        longBreakDuration: parseInt(longBreakInput, 10),
        sessionsPerCycle: parseInt(sessionsInput, 10),
      };
      const ok = await saveSettings(newSettings);
      if (!ok) throw new Error('Error');
      setSettings(newSettings);
      Alert.alert('✅ Guardado', 'Los cambios se aplicarán en la próxima sesión.');
    } catch {
      Alert.alert('Error', 'No se pudo guardar.');
    } finally {
      setSaving(false);
    }
  }

  // Guarda un toggle inmediatamente al cambiarlo
  async function handleToggle(key: keyof AppSettings, value: boolean) {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    // Guardar inmediatamente para que el cambio persista
    try { await saveSettings(updated); } catch {}
  }

  // Maneja el toggle de notificaciones con solicitud de permisos
  async function handleNotificationsToggle(value: boolean) {
    if (value) {
      // Al activar, solicitar permisos del sistema
      const granted = await requestNotificationPermissions();
      if (!granted) {
        Alert.alert('Permisos denegados', 'Activa las notificaciones en la configuración del dispositivo.');
        return;
      }
    }
    await handleToggle('notificationsEnabled', value);
  }

  // Restaura los valores por defecto
  function handleReset() {
    Alert.alert('Restaurar', '¿Restaurar valores por defecto?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Restaurar',
        onPress: () => {
          setFocusInput(DEFAULT_SETTINGS.focusDuration.toString());
          setShortBreakInput(DEFAULT_SETTINGS.shortBreakDuration.toString());
          setLongBreakInput(DEFAULT_SETTINGS.longBreakDuration.toString());
          setSessionsInput(DEFAULT_SETTINGS.sessionsPerCycle.toString());
          setSettings(DEFAULT_SETTINGS);
        },
      },
    ]);
  }

  // ─── Loading state ────────────────────────────────────────────────────
  if (loading) {
    return (
      <AnimatedBackground intensity="low">
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </AnimatedBackground>
    );
  }

  // ─── Render ───────────────────────────────────────────────────────────
  return (
    <AnimatedBackground intensity="low">
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={styles.container} contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

          {/* ─── Sección: Duración ───────────────────────────────── */}
          <Text style={styles.sectionTitle}>⏱ DURACIÓN</Text>
          <GlassCard>
            <SettingRow icon="timer-outline" iconColor={colors.primary} iconBg={colors.primaryGlow}
              label="Enfoque" sublabel="1 - 120 min">
              <TextInput style={styles.input} value={focusInput} onChangeText={setFocusInput}
                keyboardType="number-pad" maxLength={3} placeholderTextColor={colors.textMuted} />
            </SettingRow>
            <GlassDivider />
            <SettingRow icon="cafe-outline" iconColor={colors.shortBreak} iconBg={colors.shortBreakGlow}
              label="Descanso corto" sublabel="1 - 30 min">
              <TextInput style={styles.input} value={shortBreakInput} onChangeText={setShortBreakInput}
                keyboardType="number-pad" maxLength={2} placeholderTextColor={colors.textMuted} />
            </SettingRow>
            <GlassDivider />
            <SettingRow icon="bed-outline" iconColor={colors.longBreak} iconBg={colors.longBreakGlow}
              label="Descanso largo" sublabel="5 - 60 min">
              <TextInput style={styles.input} value={longBreakInput} onChangeText={setLongBreakInput}
                keyboardType="number-pad" maxLength={2} placeholderTextColor={colors.textMuted} />
            </SettingRow>
          </GlassCard>

          {/* ─── Sección: Sesiones ───────────────────────────────── */}
          <Text style={styles.sectionTitle}>🔄 SESIONES</Text>
          <GlassCard>
            <SettingRow icon="repeat-outline" iconColor={colors.warning} iconBg={colors.warningGlow}
              label="Sesiones por ciclo" sublabel="1 - 10 sesiones">
              <TextInput style={styles.input} value={sessionsInput} onChangeText={setSessionsInput}
                keyboardType="number-pad" maxLength={2} placeholderTextColor={colors.textMuted} />
            </SettingRow>
          </GlassCard>

          {/* ─── Sección: Preferencias ───────────────────────────── */}
          <Text style={styles.sectionTitle}>🔧 PREFERENCIAS</Text>
          <GlassCard>
            <SettingRow icon="phone-portrait-outline" iconColor={colors.primary} iconBg={colors.primaryGlow}
              label="Vibración" sublabel="Feedback háptico">
              <Switch value={settings.hapticsEnabled}
                onValueChange={(val) => handleToggle('hapticsEnabled', val)}
                trackColor={{ false: colors.textMuted, true: colors.primary }}
                thumbColor={colors.textPrimary} />
            </SettingRow>
            <GlassDivider />
            <SettingRow icon="musical-notes-outline" iconColor={colors.accent} iconBg={colors.accentGlow}
              label="Sonido" sublabel="Al completar fase">
              <Switch value={settings.soundEnabled}
                onValueChange={(val) => handleToggle('soundEnabled', val)}
                trackColor={{ false: colors.textMuted, true: colors.accent }}
                thumbColor={colors.textPrimary} />
            </SettingRow>
            <GlassDivider />
            <SettingRow icon="notifications-outline" iconColor={colors.success} iconBg={colors.successGlow}
              label="Notificaciones" sublabel="Alertas al terminar fase">
              <Switch value={settings.notificationsEnabled}
                onValueChange={handleNotificationsToggle}
                trackColor={{ false: colors.textMuted, true: colors.success }}
                thumbColor={colors.textPrimary} />
            </SettingRow>
          </GlassCard>

          {/* ─── Botón guardar ────────────────────────────────────── */}
          <TouchableOpacity style={[styles.saveBtn, saving && { opacity: 0.6 }]}
            onPress={handleSave} disabled={saving} activeOpacity={0.85}>
            <LinearGradient colors={colors.gradientFocus} style={styles.saveBtnGradient}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              {saving ? (
                <ActivityIndicator size="small" color={colors.textPrimary} />
              ) : (
                <Ionicons name="save-outline" size={18} color={colors.textPrimary} />
              )}
              <Text style={styles.saveBtnText}>{saving ? 'Guardando...' : 'Guardar configuración'}</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Restaurar */}
          <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
            <Ionicons name="refresh-outline" size={14} color={colors.textSecondary} />
            <Text style={styles.resetBtnText}>Restaurar valores por defecto</Text>
          </TouchableOpacity>

          {/* Info */}
          <GlassCard style={styles.appInfoCard} intensity="light">
            <Text style={styles.appInfoTitle}>FocusWear v1.0.0</Text>
            <Text style={styles.appInfoText}>React Native + Expo SDK 54</Text>
            <Text style={styles.appInfoText}>Aplicación Wearable</Text>
          </GlassCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </AnimatedBackground>
  );
}

// ─── Componente SettingRow ────────────────────────────────────────────────────
// Fila reutilizable para cada opción de configuración
function SettingRow({ icon, iconColor, iconBg, label, sublabel, children }: {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string; iconBg: string;
  label: string; sublabel: string;
  children: React.ReactNode;
}) {
  return (
    <View style={rowStyles.row}>
      <View style={[rowStyles.iconContainer, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={16} color={iconColor} />
      </View>
      <View style={rowStyles.labelContainer}>
        <Text style={rowStyles.label}>{label}</Text>
        <Text style={rowStyles.sublabel}>{sublabel}</Text>
      </View>
      {children}
    </View>
  );
}