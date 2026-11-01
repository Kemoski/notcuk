import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { PostItCard } from '@/core/components/PostItCard';
import { colors } from '@/core/theme/colors';
import { fonts } from '@/core/theme/typography';
import { tr } from '@/i18n/tr';
import { exportBackup, pickBackup, restoreBackup } from '../backupService';

/** Ayarlar ekranındaki "Yedekleme" post-it'i: dışa aktar / geri yükle. */
export function BackupSettings() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setMessage(null);
    try {
      await action();
    } catch {
      setMessage(tr.backup.failed);
    } finally {
      setBusy(false);
    }
  };

  const onExport = () => run(exportBackup);

  const onImport = () =>
    run(async () => {
      const picked = await pickBackup();
      if (picked === null) return;
      if (!picked.ok) {
        setMessage(tr.backup.errors[picked.error]);
        return;
      }
      const { data } = picked;
      Alert.alert(
        tr.backup.confirmTitle,
        tr.backup.confirmBody(data.tasks.length, data.templates.length),
        [
          { text: tr.common.cancel, style: 'cancel' },
          {
            text: tr.backup.confirmAction,
            style: 'destructive',
            onPress: () => {
              restoreBackup(data);
              setMessage(tr.backup.restored);
            },
          },
        ],
      );
    });

  return (
    <PostItCard color="purple" tilt={-1}>
      <Text style={styles.title}>{tr.backup.title}</Text>
      <Text style={styles.help}>{tr.backup.help}</Text>
      <View style={styles.row}>
        <Button label={tr.backup.export} onPress={onExport} disabled={busy} />
        <Button label={tr.backup.import} onPress={onImport} disabled={busy} secondary />
      </View>
      {message && <Text style={styles.message}>{message}</Text>}
    </PostItCard>
  );
}

function Button({
  label,
  onPress,
  disabled,
  secondary,
}: {
  label: string;
  onPress: () => void;
  disabled: boolean;
  secondary?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[styles.button, secondary && styles.secondary, disabled && styles.disabled]}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
    >
      <Text style={[styles.buttonText, secondary && styles.secondaryText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 30, lineHeight: 34, fontFamily: fonts.hand, color: colors.ink },
  help: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fonts.body,
    color: colors.inkSoft,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  button: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 22,
    backgroundColor: colors.ink,
  },
  secondary: { backgroundColor: 'rgba(255, 255, 255, 0.75)' },
  disabled: { opacity: 0.5 },
  buttonText: { fontSize: 14, fontFamily: fonts.bodyHeavy, color: colors.postIt.yellow },
  secondaryText: { color: colors.ink },
  message: { marginTop: 10, fontSize: 14, fontFamily: fonts.bodyBold, color: colors.ink },
});
