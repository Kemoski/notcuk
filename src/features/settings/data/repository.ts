import { db } from '@/core/db/client';
import { createSettingsRepository } from './settingsRepository';

export const settingsRepository = createSettingsRepository(db);
