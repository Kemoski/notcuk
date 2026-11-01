import type { Task } from '@/core/db/schema';
import { splitForDisplay } from '@/features/today/domain/task';

export const WIDGET_MAX_ITEMS = 5;

export interface WidgetItem {
  title: string;
  time: string | null;
  done: boolean;
}

export interface WidgetModel {
  done: number;
  total: number;
  items: WidgetItem[];
  /** Listede gösterilemeyen görev sayısı ("+2 görev daha"). */
  more: number;
}

/** Ana ekran widget'ı: bugünün ilk 5 görevi, uygulamadaki sırayla (saatliler üstte). */
export function buildWidgetModel(todayTasks: readonly Task[]): WidgetModel {
  const { timed, untimed } = splitForDisplay(todayTasks);
  const ordered = [...timed, ...untimed];
  return {
    done: todayTasks.filter((t) => t.status === 'done').length,
    total: todayTasks.length,
    items: ordered.slice(0, WIDGET_MAX_ITEMS).map((t) => ({
      title: t.title,
      time: t.time,
      done: t.status === 'done',
    })),
    more: Math.max(ordered.length - WIDGET_MAX_ITEMS, 0),
  };
}
