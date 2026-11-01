import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { db } from '@/core/db/client';
import migrations from '@/core/db/migrations/migrations';
import { colors } from '@/core/theme/colors';
import { ThemeContext, themes } from '@/core/theme/theme';
import { fontAssets } from '@/core/theme/typography';
import { useSettingsStore } from '@/features/settings/store';
import { DayBoundaryGate } from '@/features/today/DayBoundaryGate';
import { tr } from '@/i18n/tr';

// Açılış ekranı, veritabanı/font/ayarlar hazır olana kadar kalsın (arada boş ekran olmasın).
SplashScreen.preventAutoHideAsync().catch(() => undefined);

const sheet = {
  presentation: 'formSheet',
  sheetGrabberVisible: true,
  sheetCornerRadius: 28,
} as const;

export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  // Font yüklenemezse sistem fontuyla devam edilir.
  const ready = success && (fontsLoaded || !!fontError);

  useEffect(() => {
    if (error) SplashScreen.hideAsync().catch(() => undefined);
  }, [error]);

  return (
    <GestureHandlerRootView style={styles.root}>
      {error ? (
        <View style={styles.center}>
          <Text style={styles.error}>{tr.db.migrationError}</Text>
          <Text>{error.message}</Text>
        </View>
      ) : ready ? (
        <App />
      ) : null}
    </GestureHandlerRootView>
  );
}

/** Veritabanı hazır olduktan sonra: ayarlar → tema → gün sınırı → ekranlar. */
function App() {
  const settings = useSettingsStore((s) => s.settings);
  const hydrate = useSettingsStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (settings) SplashScreen.hideAsync().catch(() => undefined);
  }, [settings]);

  if (!settings) return null;
  const theme = themes[settings.theme];

  return (
    <ThemeContext.Provider value={theme}>
      <StatusBar style={theme.statusBar} />
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <DayBoundaryGate>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: theme.background },
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="task/[id]" options={{ ...sheet, sheetAllowedDetents: [0.9] }} />
            <Stack.Screen name="settings" />
            <Stack.Screen name="routines" />
            <Stack.Screen name="routine/[id]" options={{ ...sheet, sheetAllowedDetents: [0.92] }} />
            <Stack.Screen name="history" />
            <Stack.Screen
              name="notification-permission"
              options={{ ...sheet, sheetAllowedDetents: [0.6] }}
            />
          </Stack>
        </DayBoundaryGate>
      </View>
    </ThemeContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 },
  error: { fontSize: 18, fontWeight: '700', color: colors.missed },
});
