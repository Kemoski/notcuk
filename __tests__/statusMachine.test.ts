import type { TaskStatus } from '@/core/db/schema';
import {
  InvalidTransitionError,
  can,
  transition,
  type TaskEvent,
} from '@/features/today/domain/statusMachine';

const TODAY = '2026-10-31';
const YESTERDAY = '2026-10-30';
const TOMORROW = '2026-11-01';

const task = (status: TaskStatus, day = TODAY) => ({ status, day });

describe('görev durum makinesi', () => {
  it.each<[TaskStatus, string, TaskEvent, TaskStatus]>([
    ['pending', TODAY, 'check', 'done'],
    ['pending', TOMORROW, 'check', 'done'],
    ['done', TODAY, 'uncheck', 'pending'],
    ['pending', YESTERDAY, 'miss', 'missed'],
    ['missed', YESTERDAY, 'carry', 'missed'],
  ])('%s (%s) --%s--> %s', (from, day, event, to) => {
    expect(transition(task(from, day), event, TODAY)).toBe(to);
  });

  it.each<[TaskStatus, string, TaskEvent]>([
    ['done', YESTERDAY, 'uncheck'], // gün bitince yeşil tik kesinleşir
    ['pending', YESTERDAY, 'check'], // geçmiş güne tik atılamaz
    ['missed', YESTERDAY, 'check'], // kırmızı hiçbir zaman yeşile dönmez
    ['missed', YESTERDAY, 'uncheck'],
    ['pending', TODAY, 'miss'], // gün bitmeden kaçırılmaz
    ['done', YESTERDAY, 'miss'],
    ['pending', YESTERDAY, 'carry'],
    ['done', TODAY, 'check'],
  ])('%s (%s) --%s--> hata', (from, day, event) => {
    expect(() => transition(task(from, day), event, TODAY)).toThrow(InvalidTransitionError);
    expect(can(task(from, day), event, TODAY)).toBe(false);
  });
});
