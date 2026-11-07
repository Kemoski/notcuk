import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, shadows } from '@/core/theme/colors';
import { fonts } from '@/core/theme/typography';

export const SNACKBAR_DURATION_MS = 4000;

interface SnackbarProps {
  message: string;
  actionLabel: string;
  onAction: () => void;
  onDismiss: () => void;
  /** Değişince süre baştan başlar (aynı mesaj art arda gösterilirse). */
  showKey: number;
}

export function Snackbar({ message, actionLabel, onAction, onDismiss, showKey }: SnackbarProps) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, SNACKBAR_DURATION_MS);
    return () => clearTimeout(timer);
  }, [showKey, onDismiss]);

  return (
    <View style={styles.bar} accessibilityLiveRegion="polite">
      <Text style={styles.message}>{message}</Text>
      <Pressable onPress={onAction} hitSlop={12} style={styles.action} accessibilityRole="button">
        <Text style={styles.actionText}>{actionLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 16,
    right: 16,
    // + düğmesinin (bottom 32, 66 yükseklik) üstünde dursun.
    bottom: 112,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 18,
    borderRadius: 18,
    backgroundColor: colors.ink,
    boxShadow: shadows.lifted,
  },
  message: { flex: 1, color: colors.paper, fontSize: 15, fontFamily: fonts.bodyBold },
  action: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 18 },
  actionText: { color: colors.postIt.yellow, fontSize: 15, fontFamily: fonts.bodyHeavy },
});
