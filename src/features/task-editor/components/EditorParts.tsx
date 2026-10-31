import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { PaperBackground } from '@/core/components/PaperBackground';
import { colors, shadows } from '@/core/theme/colors';
import { fonts } from '@/core/theme/typography';

/** Düzenleyicinin kâğıt zeminli, kaydırılabilir gövdesi. */
export function Sheet({ children }: { children: ReactNode }) {
  return (
    <View style={styles.sheet}>
      <PaperBackground />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </View>
  );
}

/** Solda etiket, sağda değer satırı. */
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.fieldValue}>{children}</View>
    </View>
  );
}

export function Chip({
  label,
  onPress,
  strong,
}: {
  label: string;
  onPress?: () => void;
  strong?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={styles.chip}
      accessibilityRole={onPress ? 'button' : 'text'}
    >
      <Text style={[styles.chipText, strong && styles.chipStrong]}>{label}</Text>
    </Pressable>
  );
}

export function PrimaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.primary} accessibilityRole="button">
      <Text style={styles.primaryText}>{label}</Text>
    </Pressable>
  );
}

export const partStyles = StyleSheet.create({
  label: { fontSize: 15, fontFamily: fonts.bodyHeavy, color: colors.ink },
});

const styles = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: colors.paper },
  content: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 40, gap: 18 },
  field: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  fieldValue: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: partStyles.label,
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 22,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  chipText: { fontSize: 15, fontFamily: fonts.bodyBold, color: colors.ink },
  chipStrong: { fontFamily: fonts.bodyHeavy },
  primary: {
    minHeight: 52,
    justifyContent: 'center',
    paddingHorizontal: 32,
    borderRadius: 26,
    backgroundColor: colors.ink,
    boxShadow: shadows.card,
  },
  primaryText: { fontSize: 16, fontFamily: fonts.bodyHeavy, color: colors.postIt.yellow },
});
