// App.tsx
// Componente raíz de FocusWear
// Configura proveedores principales y el handler de notificaciones.

import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';
import AppNavigator from './src/navigation/AppNavigator';
import { TimerProvider } from './src/context/TimerContext';
import {
  setupNotificationHandler,
  setupNotificationChannel,
} from './src/services/notifications';

// Configurar handler de notificaciones al cargar el módulo
// Esto permite que las notificaciones se muestren cuando la app está en foreground
setupNotificationHandler();

export default function App() {
  // Configurar canal de notificaciones Android al iniciar la app
  useEffect(() => {
    setupNotificationChannel();
  }, []);

  return (
    // GestureHandlerRootView es requerido por react-native-gesture-handler
    <GestureHandlerRootView style={appStyles.container}>
      {/* SafeAreaProvider maneja los márgenes seguros del dispositivo */}
      <SafeAreaProvider>
        <StatusBar style="light" backgroundColor="#0F172A" />
        {/* Navegador principal de la aplicación */}
        <TimerProvider>
          <AppNavigator />
        </TimerProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const appStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
});