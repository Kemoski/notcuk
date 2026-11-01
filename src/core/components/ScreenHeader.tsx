import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { makeStyles } from '@/core/theme/theme';
import { fonts } from '@/core/theme/typography';
import { tr } from '@/i18n/tr';

/** Alt ekranların üst barı: geri düğmesi + el yazısı başlık (+ isteğe bağlı sağ öğe). */
export function ScreenHeader({ title, right }: { title: string; right?: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.header}>
      <Pressable
        onPress={() => router.back()}
        style={styles.back}
        accessibilityRole="button"
        accessibilityLabel={tr.common.back}
      >
        <Text style={styles.backText}>‹</Text>
      </Pressable>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {right}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.surface,
    boxShadow: t.shadows.soft,
  },
  backText: { fontSize: 30, lineHeight: 34, fontFamily: fonts.bodyHeavy, color: t.text },
  title: { flex: 1, fontSize: 46, lineHeight: 52, fontFamily: fonts.hand, color: t.text },
}));
