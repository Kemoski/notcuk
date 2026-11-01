import type { RecurrenceRule } from '@/core/db/schema';
import { tr } from '@/i18n/tr';
import { parseWeekdays } from './domain/recurrence';

/** "Her gün", "Hafta içi" ya da "Pzt, Çar, Cum". */
export function ruleLabel(rule: RecurrenceRule, weekdays: string | null): string {
  if (rule !== 'custom') return tr.routines.rules[rule];
  return parseWeekdays(weekdays)
    .map((d) => tr.weekdaysShort[d - 1])
    .join(', ');
}
