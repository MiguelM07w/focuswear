// src/services/notifications.ts
// Servicio de notificaciones locales para FocusWear
// Usa expo-notifications con triggers DATE (más fiables en background)

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const CHANNEL_ID = 'focuswear_timer';
const SILENT_CHANNEL_ID = 'focuswear_timer_silent';

export interface ScheduleNotificationOptions {
  /** Si false, la notificación no reproduce sonido */
  soundEnabled?: boolean;
  /** Timestamp absoluto (ms) en que debe dispararse; más fiable que segundos relativos */
  endTimestamp?: number;
}

/**
 * Configura el handler de notificaciones para que se muestren en primer plano
 */
export function setupNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async (notification) => {
      const data = notification.request.content.data as
        | { soundEnabled?: boolean }
        | undefined;
      const shouldPlaySound = data?.soundEnabled !== false;

      return {
        shouldPlaySound,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      };
    },
  });
}

/**
 * Configura los canales de notificaciones para Android (con y sin sonido)
 */
export async function setupNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Temporizador FocusWear',
    description: 'Notificaciones del temporizador Pomodoro con sonido',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#6366F1',
    sound: 'default',
    enableVibrate: true,
  });

  await Notifications.setNotificationChannelAsync(SILENT_CHANNEL_ID, {
    name: 'Temporizador FocusWear (silencioso)',
    description: 'Notificaciones del temporizador Pomodoro sin sonido',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#6366F1',
    sound: null,
    enableVibrate: true,
  });
}

export async function requestNotificationPermissions(): Promise<boolean> {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    if (existingStatus === 'granted') return true;

    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('[Notifications] Error al solicitar permisos:', error);
    return false;
  }
}

export async function hasNotificationPermissions(): Promise<boolean> {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    return status === 'granted';
  } catch {
    return false;
  }
}

/**
 * Programa una notificación local usando un trigger DATE (fiable en background).
 */
export async function scheduleTimerNotification(
  seconds: number,
  title: string,
  body: string,
  options: ScheduleNotificationOptions = {}
): Promise<string | null> {
  try {
    const soundEnabled = options.soundEnabled ?? true;
    const safeSeconds = Math.max(seconds, 1);
    const triggerDate = options.endTimestamp
      ? new Date(options.endTimestamp)
      : new Date(Date.now() + safeSeconds * 1000);

    // Evitar programar en el pasado
    if (triggerDate.getTime() <= Date.now()) {
      triggerDate.setTime(Date.now() + 1000);
    }

    await cancelAllScheduledNotifications();

    const channelId =
      Platform.OS === 'android'
        ? soundEnabled
          ? CHANNEL_ID
          : SILENT_CHANNEL_ID
        : undefined;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: soundEnabled ? 'default' : undefined,
        data: { type: 'timer', source: 'focuswear', soundEnabled },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        channelId,
      },
    });

    console.log(
      `[Notifications] Programada para ${triggerDate.toISOString()}: "${title}" (sonido: ${soundEnabled})`
    );
    return id;
  } catch (error) {
    console.error('[Notifications] Error al programar notificación:', error);
    return null;
  }
}

/**
 * Muestra una alerta inmediata al completar fase (útil en primer plano)
 */
export async function presentPhaseCompleteNotification(
  title: string,
  body: string,
  soundEnabled: boolean
): Promise<void> {
  try {
    const channelId =
      Platform.OS === 'android'
        ? soundEnabled
          ? CHANNEL_ID
          : SILENT_CHANNEL_ID
        : undefined;

    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: soundEnabled ? 'default' : undefined,
        data: { type: 'timer', source: 'focuswear', soundEnabled },
      },
      trigger:
        Platform.OS === 'android' && channelId
          ? { channelId }
          : null,
    });
  } catch (error) {
    console.error('[Notifications] Error al presentar notificación:', error);
  }
}

export async function cancelAllScheduledNotifications(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('[Notifications] Error al cancelar notificaciones:', error);
  }
}
