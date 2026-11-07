import type { ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PaperBackground } from '@/core/components/PaperBackground';
import { makeStyles } from '@/core/theme/theme';
import { fonts } from '@/core/theme/typography';

/** Düzenleyicinin kâğıt zeminli, kaydırılabilir gövdesi. */
export function Sheet({ children }: { children: ReactNode }) {
  const styles = useStyles();
  // Alt düğmeler Android'in gezinme çubuğunun altına girmesin.
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={styles.sheet}>
      <PaperBackground />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 40 + bottom }]}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </View>
  );
}

/** Solda etiket, sağda değer satırı. */
export function Field({ label, children }: { label: string; children: ReactNode }) {
  const styles = useStyles();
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
  const styles = useStyles();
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

/** Zemin üzerindeki alan etiketi ("Hatırlat" gibi alt satıra taşan alanlar için). */
export function FieldLabel({ children }: { children: string }) {
  const styles = useStyles();
  return <Text style={styles.label}>{children}</Text>;
}

export function PrimaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  const styles = useStyles();
  return (
    <Pressable onPress={onPress} style={styles.primary} accessibilityRole="button">
      <Text style={styles.primaryText}>{label}</Text>
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  sheet: { flex: 1, backgroundColor: t.background },
  content: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 40, gap: 18 },
  field: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  fieldValue: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontSize: 15, fontFamily: fonts.bodyHeavy, color: t.text },
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 22,
    backgroundColor: t.surface,
    borderWidth: 1,
    borderColor: t.surfaceBorder,
  },
  chipText: { fontSize: 15, fontFamily: fonts.bodyBold, color: t.text },
  chipStrong: { fontFamily: fonts.bodyHeavy },
  primary: {
    minHeight: 52,
    justifyContent: 'center',
    paddingHorizontal: 32,
    borderRadius: 26,
    backgroundColor: t.primary,
    boxShadow: t.shadows.card,
  },
  primaryText: { fontSize: 16, fontFamily: fonts.bodyHeavy, color: t.onPrimary },
}));
