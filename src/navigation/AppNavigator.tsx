// src/navigation/AppNavigator.tsx
// ─────────────────────────────────────────────────────────────
// Navegador principal con tabs inferiores flotantes.
//
// RESPONSIVE:
//   • Alturas, paddings, márgenes y radios se calculan con
//     responsive(small, medium, large) → adapta a relojes,
//     teléfonos y tablets automáticamente.
//   • Fuentes escaladas con fp() para densidad de pantalla.
//   • Platform.select diferencia iOS / Android donde hace falta.
//
// HEADER:
//   • Fondo acrílico semitransparente simulado sin librerías.
//   • Capas: base translúcida + tinte + reflejo + glow + borde.
//
// TAB BAR:
//   • Flotante con márgenes internos para no tocar bordes.
//   • Borde luminoso sutil con glow en el contorno.
//   • Íconos activos con resplandor circular difuso.
//   • Altura y tipografía compactas y finas.
// ─────────────────────────────────────────────────────────────

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Platform, View, Text, StyleSheet } from 'react-native';

import HomeScreen from '../screens/HomeScreen';
import TimerScreen from '../screens/TimerScreen';
import HistoryScreen from '../screens/HistoryScreen';
import StatsScreen from '../screens/StatsScreen';
import SettingsScreen from '../screens/SettingsScreen';

import colors from '../theme/colors';
import { fp, responsive } from '../theme/responsive';
import { MainTabParamList } from '../types';

const Tab = createBottomTabNavigator<MainTabParamList>();

// ─────────────────────────────────────────────────────────────
// HEADER — Fondo acrílico Dark Luxury
// ─────────────────────────────────────────────────────────────
// Efecto glass refinado con profundidad:
//   1. Base carbón translúcida — más elegante que azul oscuro
//   2. Velo satinado — capa de lujo sutil
//   3. Línea de horizonte — separador metálico superior
//   4. Glow de ambiente — iluminación inferior difusa
//   5. Borde de precisión — separador limpio inferior
// ─────────────────────────────────────────────────────────────
function HeaderGlassBackground() {
  return (
    <View style={[StyleSheet.absoluteFillObject]} pointerEvents="none">
      {/* 1. Base carbón — tono más neutro y premium */}
      <View
        style={[
          StyleSheet.absoluteFillObject,
          {
            backgroundColor:
              Platform.OS === 'ios'
                ? 'rgba(18, 18, 22, 0.65)'   // iOS: carbón translúcido
                : 'rgba(18, 18, 22, 0.85)',   // Android: más denso
          },
        ]}
      />

      {/* 2. Velo satinado — wash grisáceo elegante */}
      <View
        style={[
          StyleSheet.absoluteFillObject,
          { backgroundColor: 'rgba(255, 255, 255, 0.03)' },
        ]}
      />

      {/* 3. Tinte cálido sutil — contraste con el fondo frío */}
      <View
        style={[
          StyleSheet.absoluteFillObject,
          { backgroundColor: 'rgba(255, 200, 150, 0.015)' },
        ]}
      />

      {/* 4. Línea de horizonte — reflejo metálico superior */}
      <View style={glassStyles.horizonLine} />

      {/* 5. Glow de ambiente inferior */}
      <View style={glassStyles.ambientGlow} />

      {/* 6. Borde de precisión */}
      <View style={glassStyles.precisionBorder} />
    </View>
  );
}

const glassStyles = StyleSheet.create({
  // Línea de horizonte metálica
  horizonLine: {
    position: 'absolute',
    top: 0,
    left: '10%',
    right: '10%',
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.20)',
    shadowColor: 'rgba(255, 255, 255, 0.30)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
  },
  // Glow ambiental difuso en la base
  ambientGlow: {
    position: 'absolute',
    bottom: -2,
    left: '15%',
    right: '15%',
    height: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(120, 160, 255, 0.20)',
    shadowColor: 'rgba(120, 160, 255, 0.40)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
  },
  // Borde inferior de precisión
  precisionBorder: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
});

// ─────────────────────────────────────────────────────────────
// HEADER — Título Dark Luxury para HomeScreen
// ─────────────────────────────────────────────────────────────
// Diseño premium con:
//   • Marco angular (cuadrado con esquinas redondeadas sutiles)
//   • Icono sólido en lugar de outline
//   • Tipografía con peso medio-alta y tracking elegante
//   • Separador visual entre icono y texto
// ─────────────────────────────────────────────────────────────
function HomeTitle() {
  return (
    <View style={headerStyles.titleContainer}>
      <View style={headerStyles.iconFrame}>
        <Ionicons 
          name="timer" 
          size={responsive(13, 15, 17)} 
          color={colors.primaryLight} 
        />
      </View>
      
      <View style={headerStyles.divider} />
      
      <Text style={headerStyles.titleText}>FocusWear</Text>
    </View>
  );
}

const headerStyles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: responsive(4, 6, 8),
  },
  // Marco angular premium (esquinas más marcadas)
  iconFrame: {
    width: responsive(24, 28, 30),
    height: responsive(24, 28, 30),
    borderRadius: responsive(6, 7, 8),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    // Sombra interna sutil
    shadowColor: 'rgba(0, 0, 0, 0.3)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
  },
  // Separador vertical elegante
  divider: {
    width: StyleSheet.hairlineWidth,
    height: responsive(16, 18, 20),
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    marginHorizontal: responsive(8, 10, 12),
  },
  titleText: {
    color: colors.textPrimary,
    fontSize: fp(17),
    fontWeight: '700',
    letterSpacing: 0.8,
    // Ligera sombra para profundidad
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});

// ─────────────────────────────────────────────────────────────
// TAB BAR — Ícono con glow circular
// ─────────────────────────────────────────────────────────────
// Cuando el tab está activo, se muestra un círculo difuso
// detrás del ícono con color azul translúcido.
// Esto reemplaza el highlight rectangular por defecto.
// ─────────────────────────────────────────────────────────────
function TabIcon({
  iconName,
  focused,
  color,
  size,
}: {
  iconName: keyof typeof Ionicons.glyphMap;
  focused: boolean;
  color: string;
  size: number;
}) {
  // Tamaño del ícono responsivo
  const iconSize = responsive(17, size - 2, size);

  return (
    <View style={tabIconStyles.wrapper}>
      {/* Glow circular solo cuando está activo */}
      {focused && <View style={tabIconStyles.glow} />}
      <Ionicons name={iconName} size={iconSize} color={color} />
    </View>
  );
}

const tabIconStyles = StyleSheet.create({
  // Contenedor centrado del ícono
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: responsive(30, 36, 40),   // Se adapta al tamaño de pantalla
    height: responsive(30, 36, 40),
  },
  // Resplandor circular difuso detrás del ícono activo
  glow: {
    position: 'absolute',
    width: responsive(26, 32, 36),
    height: responsive(26, 32, 36),
    borderRadius: responsive(13, 16, 18),
    backgroundColor: 'rgba(96, 165, 250, 0.12)',
  },
});

// ─────────────────────────────────────────────────────────────
// TAB BAR — Fondo con borde luminoso
// ─────────────────────────────────────────────────────────────
// Componente que se renderiza detrás del tab bar.
// Agrega un borde con glow luminoso suave alrededor
// del contorno de la barra, sin afectar la interacción.
// ─────────────────────────────────────────────────────────────
function TabBarBackground() {
  // Radio de los bordes — debe coincidir con tabBarStyle
  const radius = responsive(16, 22, 26);

  return (
    <View
      style={[StyleSheet.absoluteFillObject, { borderRadius: radius, overflow: 'hidden' }]}
      pointerEvents="none"
    >
      {/* Fondo base oscuro */}
      <View
        style={[
          StyleSheet.absoluteFillObject,
          {
            backgroundColor: 'rgba(12, 20, 38, 0.96)',
            borderRadius: radius,
          },
        ]}
      />

      {/* Glow superior — iluminación en el borde top */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: responsive(20, 30, 40),
          right: responsive(20, 30, 40),
          height: 1,
          borderRadius: 999,
          backgroundColor: 'rgba(96, 165, 250, 0.22)',
        }}
      />

      {/* Reflejo superior completo más sutil */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: StyleSheet.hairlineWidth,
          backgroundColor: 'rgba(255, 255, 255, 0.10)',
        }}
      />

      {/* Glow lateral izquierdo */}
      <View
        style={{
          position: 'absolute',
          top: responsive(8, 12, 14),
          bottom: responsive(8, 12, 14),
          left: 0,
          width: StyleSheet.hairlineWidth,
          backgroundColor: 'rgba(96, 165, 250, 0.10)',
        }}
      />

      {/* Glow lateral derecho */}
      <View
        style={{
          position: 'absolute',
          top: responsive(8, 12, 14),
          bottom: responsive(8, 12, 14),
          right: 0,
          width: StyleSheet.hairlineWidth,
          backgroundColor: 'rgba(96, 165, 250, 0.10)',
        }}
      />

      {/* Glow inferior centrado */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: responsive(30, 40, 50),
          right: responsive(30, 40, 50),
          height: 1,
          borderRadius: 999,
          backgroundColor: 'rgba(96, 165, 250, 0.12)',
        }}
      />
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// NAVEGADOR PRINCIPAL
// ─────────────────────────────────────────────────────────────
// Tab.Navigator con 5 pantallas.
//
// Responsive breakdown:
//   • responsive(S, M, L) → small (reloj), medium (teléfono),
//     large (tablet)
//   • fp(n) → font pixels escalados a densidad de pantalla
//   • Platform.select → diferencia iOS y Android
// ─────────────────────────────────────────────────────────────
export default function AppNavigator() {
  // ── Dimensiones responsivas del tab bar ──
  // Altura total de la barra según plataforma y dispositivo
  const tabBarHeight =
    Platform.OS === 'ios'
      ? responsive(50, 72, 80)      // iOS: 50 reloj | 72 phone | 80 tablet
      : responsive(44, 56, 64);     // Android: 44 | 56 | 64

  // Padding inferior (compensa safe area en iOS)
  const tabBarPaddingBottom =
    Platform.OS === 'ios'
      ? responsive(6, 18, 22)
      : responsive(4, 8, 10);

  // Radio de esquinas del tab bar
  const tabBarRadius = responsive(16, 22, 26);

  // Margen horizontal — separa la barra de los bordes de pantalla
  const tabBarMarginH = responsive(16, 22, 28);

  // Margen inferior — separa la barra del fondo de pantalla
  const tabBarMarginB = responsive(8, 14, 18);

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          // ── Ícono de cada tab ──
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: keyof typeof Ionicons.glyphMap = 'home';
            switch (route.name) {
              case 'Home':
                iconName = focused ? 'home' : 'home-outline';
                break;
              case 'Timer':
                iconName = focused ? 'timer' : 'timer-outline';
                break;
              case 'History':
                iconName = focused ? 'list' : 'list-outline';
                break;
              case 'Stats':
                iconName = focused ? 'bar-chart' : 'bar-chart-outline';
                break;
              case 'Settings':
                iconName = focused ? 'settings' : 'settings-outline';
                break;
            }
            return (
              <TabIcon
                iconName={iconName}
                focused={focused}
                color={color}
                size={size}
              />
            );
          },

          // ── Colores de tint ──
          tabBarActiveTintColor: colors.primaryLight,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarHideOnKeyboard: true,

          // ── Fondo personalizado del tab bar ──
          tabBarBackground: () => <TabBarBackground />,

          // ── Estilos del tab bar ──
          // Flotante, fina, bordes redondeados, separada de bordes
          tabBarStyle: {
            backgroundColor: 'transparent',  // El fondo lo pone TabBarBackground
            borderTopWidth: 0,
            borderRadius: tabBarRadius,
            height: tabBarHeight,
            paddingBottom: tabBarPaddingBottom,
            paddingTop: responsive(3, 5, 6),
            position: 'absolute',
            left: tabBarMarginH,              // Separación del borde izquierdo
            right: tabBarMarginH,             // Separación del borde derecho
            bottom: tabBarMarginB,            // Separación del fondo
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: 'rgba(255, 255, 255, 0.05)',
            overflow: 'hidden',
            // Sombra suave y difusa
            ...Platform.select({
              ios: {
                shadowColor: 'rgba(0, 0, 0, 0.4)',
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.18,
                shadowRadius: 14,
              },
              android: {
                elevation: 8,
              },
            }),
          },

          // Cada item del tab con su propio radio
          tabBarItemStyle: {
            marginHorizontal: responsive(1, 2, 3),
            borderRadius: responsive(10, 12, 14),
            paddingVertical: 1,
          },

          // Sin fondo activo — el glow del ícono ya lo resuelve
          tabBarActiveBackgroundColor: 'transparent',

          // Labels finos y compactos
          tabBarLabelStyle: {
            fontSize: fp(9),            // Fuente pequeña y fina
            fontWeight: '600',
            letterSpacing: 0.2,
            marginTop: -2,              // Acerca el label al ícono
          },

          // ── Header: efecto acrílico semitransparente ──
          headerBackground: () => <HeaderGlassBackground />,
          headerStyle: {
            backgroundColor: 'transparent',   // Lo maneja HeaderGlassBackground
            elevation: 0,
            shadowOpacity: 0,
            borderBottomWidth: 0,
          },
          headerTintColor: colors.textPrimary,
          headerTitleAlign: 'center' as const,
          headerTitleStyle: {
            fontWeight: 'bold' as const,
            fontSize: fp(16),
            letterSpacing: 0.3,
            color: colors.textPrimary,
          },
        })}
      >
        {/* ── Pantallas ── */}
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'Inicio', headerTitle: () => <HomeTitle /> }}
        />
        <Tab.Screen
          name="Timer"
          component={TimerScreen}
          options={{
            title: 'Timer',
            headerTitle: 'Sesión de Enfoque',
            freezeOnBlur: false,
          }}
        />
        <Tab.Screen
          name="History"
          component={HistoryScreen}
          options={{ title: 'Historial', headerTitle: 'Mis Sesiones' }}
        />
        <Tab.Screen
          name="Stats"
          component={StatsScreen}
          options={{ title: 'Stats', headerTitle: 'Mi Progreso' }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ title: 'Ajustes', headerTitle: 'Configuración' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}