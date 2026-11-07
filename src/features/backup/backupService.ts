import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { db } from '@/core/db/client';
import { systemClock } from '@/core/time/clock';
import { toDayKey } from '@/core/time/day';
import { useSettingsStore } from '@/features/settings/store';
import { processDayBoundary } from '@/features/today/processDayBoundary';
import { tr } from '@/i18n/tr';
import { createBackupRepository } from './data/backupRepository';
import {
  backupFileName,
  buildBackup,
  MAX_BACKUP_BYTES,
  parseBackup,
  type BackupData,
  type BackupError,
} from './domain/backup';

const backupRepository = createBackupRepository(db);

/** Bütün veriyi JSON'a yazar ve paylaşım menüsünü açar (Drive, Dosyalar, WhatsApp…). */
export async function exportBackup(): Promise<void> {
  const now = systemClock.now();
  const file = new File(Paths.cache, backupFileName(toDayKey(now)));
  if (file.exists) file.delete();
  await file.write(JSON.stringify(buildBackup(backupRepository.exportData(), now), null, 2));
  await Sharing.shareAsync(file.uri, {
    mimeType: 'application/json',
    dialogTitle: tr.backup.shareTitle,
  });
}

export type PickResult = { ok: true; data: BackupData } | { ok: false; error: BackupError } | null;

/** Dosya seçtirir ve doğrular; veritabanına henüz dokunmaz. İptal edilirse null. */
export async function pickBackup(): Promise<PickResult> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/plain', 'application/octet-stream'],
    copyToCacheDirectory: true,
  });
  if (result.canceled || result.assets.length === 0) return null;
  const file = new File(result.assets[0].uri);
  // Sınırı aşan dosya belleğe hiç okunmaz.
  const size = result.assets[0].size ?? file.size;
  if (size > MAX_BACKUP_BYTES) return { ok: false, error: 'tooLarge' };
  const text = await file.text();
  return parseBackup(text);
}

/** Onaydan sonra: veriyi değiştirir, ayarları ve günü yeniden yükler, bildirimleri eşitler. */
export function restoreBackup(data: BackupData): void {
  backupRepository.replaceAll(data);
  useSettingsStore.getState().hydrate();
  processDayBoundary(systemClock, data.settings.dayEndTime);
}
