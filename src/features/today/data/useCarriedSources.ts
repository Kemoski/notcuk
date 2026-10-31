import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMemo } from 'react';

import { taskRepository } from './repository';

/** Bugüne taşınmış görevlerin kaynak id'leri ("Bugüne taşı" düğmesini gizlemek için). */
export function useCarriedSources(): ReadonlySet<string> {
  const { data } = useLiveQuery(taskRepository.carriedSourcesQuery());
  return useMemo(() => new Set(data.map((r) => r.sourceId).filter((id) => id !== null)), [data]);
}
