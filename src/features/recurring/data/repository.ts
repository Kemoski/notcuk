import { randomUUID } from 'expo-crypto';

import { db } from '@/core/db/client';
import { systemClock } from '@/core/time/clock';
import { createTemplateRepository } from './templateRepository';

export const templateRepository = createTemplateRepository(db, {
  clock: systemClock,
  newId: randomUUID,
});
