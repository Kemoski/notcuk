import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { db } from '@/core/db/client';
import migrations from '@/core/db/migrations/migrations';
import { colors } from '@/core/theme/colors';
import { fontAssets } from '@/core/theme/typography';
import { DayBoundaryGate } from '@/features/today/DayBoundaryGate';
import { tr } from '@/i18n/tr';

export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  // Font yüklenemezse sistem fontuyla devam edilir.
  const ready = success && (fontsLoaded || !!fontError);

  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style="dark" />
      {error ? (
        <View style={styles.center}>
          <Text style={styles.error}>{tr.db.migrationError}</Text>
          <Text>{error.message}</Text>
        </View>
      ) : ready ? (
        <DayBoundaryGate>
          <Stack
            screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen
              name="task/[id]"
              options={{
                presentation: 'formSheet',
                sheetAllowedDetents: [0.9],
                sheetGrabberVisible: true,
                sheetCornerRadius: 28,
              }}
            />
            <Stack.Screen name="settings" />
            <Stack.Screen
              name="notification-permission"
              options={{
                presentation: 'formSheet',
                sheetAllowedDetents: [0.6],
                sheetGrabberVisible: true,
                sheetCornerRadius: 28,
              }}
            />
          </Stack>
        </DayBoundaryGate>
      ) : null}
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 },
  error: { fontSize: 18, fontWeight: '700', color: colors.missed },
});
