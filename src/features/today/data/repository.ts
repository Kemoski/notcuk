import { randomUUID } from 'expo-crypto';

import { db } from '@/core/db/client';
import { systemClock } from '@/core/time/clock';
import { createTaskRepository } from './taskRepository';

export const taskRepository = createTaskRepository(db, { clock: systemClock, newId: randomUUID });
