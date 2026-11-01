import type { Task, TaskStatus } from '@/core/db/schema';
import { buildWidgetModel } from '@/features/widget/domain/widgetModel';

const task = (
  id: string,
  sortOrder: number,
  time: string | null,
  status: TaskStatus = 'pending',
): Task => ({
  id,
  title: id,
  note: null,
  day: '2026-11-01',
  time,
  reminderOffsetMin: null,
  status,
  sortOrder,
  color: 'yellow',
  sticker: null,
  templateId: null,
  carriedFromId: null,
  notificationId: null,
  createdAt: 0,
  completedAt: null,
});

describe('ana ekran widget modeli', () => {
  it('uygulamadaki sırayla ilk 5 görevi ve kalan sayısını verir', () => {
    const model = buildWidgetModel([
      task('d', 0, null),
      task('b', 1, '14:30', 'done'),
      task('a', 2, '09:00'),
      task('e', 3, null),
      task('f', 4, null),
      task('g', 5, null),
      task('h', 6, null, 'done'),
    ]);

    expect(model.items.map((i) => i.title)).toEqual(['a', 'b', 'd', 'e', 'f']);
    expect(model.items[1]).toEqual({ title: 'b', time: '14:30', done: true });
    expect(model).toMatchObject({ done: 2, total: 7, more: 2 });
  });

  it('boş günde boş liste döner', () => {
    expect(buildWidgetModel([])).toEqual({ done: 0, total: 0, items: [], more: 0 });
  });
});
