import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/core/theme/colors';
import { tr } from '@/i18n/tr';

// Faz 0 yer tutucusu; Bugün ekranı Faz 1'de yazılacak.
export default function TodayScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.note}>
        <Text style={styles.title}>{tr.appName}</Text>
        <Text style={styles.subtitle}>{tr.today.empty}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.paper,
  },
  note: {
    padding: 24,
    backgroundColor: colors.postIt.yellow,
    transform: [{ rotate: '-1.5deg' }],
    elevation: 3,
  },
  title: { fontSize: 32, fontWeight: '700', color: colors.ink },
  subtitle: { marginTop: 8, fontSize: 16, color: colors.ink },
});
