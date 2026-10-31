import type { Task } from '@/core/db/schema';
import {
  createNotificationService,
  type NotificationGateway,
  type ReminderRequest,
} from '@/core/notifications/notificationService';
import { reminderTriggerAt, taskStartsAt } from '@/core/notifications/reminder';
import { fixedClock } from '@/core/time/clock';

type ReminderTask = Pick<Task, 'id' | 'title' | 'status' | 'day' | 'time' | 'reminderOffsetMin'>;

const task = (patch: Partial<ReminderTask> = {}): ReminderTask => ({
  id: 'a',
  title: 'Fizik ödevi',
  status: 'pending',
  day: '2026-10-31',
  time: '14:30',
  reminderOffsetMin: 15,
  ...patch,
});

const local = (d: number, h: number, m: number, month = 9) => new Date(2026, month, d, h, m);

describe('bildirim zamanı', () => {
  it('tetik = görev saati − offset', () => {
    expect(reminderTriggerAt(task(), '23:59')).toEqual(local(31, 14, 15));
    expect(reminderTriggerAt(task({ reminderOffsetMin: 0 }), '23:59')).toEqual(local(31, 14, 30));
    expect(reminderTriggerAt(task({ reminderOffsetMin: 60 }), '23:59')).toEqual(local(31, 13, 30));
  });

  it('00:10 görevi için 15 dk önce = önceki gün 23:55', () => {
    expect(reminderTriggerAt(task({ time: '00:10' }), '23:59')).toEqual(local(30, 23, 55));
  });

  it('gün sonu 02:00 iken mantıksal günün 01:00 görevi ertesi takvim gününe düşer', () => {
    expect(taskStartsAt('2026-10-31', '01:00', '02:00')).toEqual(local(1, 1, 0, 10));
    expect(taskStartsAt('2026-10-31', '03:00', '02:00')).toEqual(local(31, 3, 0));
  });

  it('saatsiz, hatırlatmasız, yapılmış ya da kaçırılmış görev bildirim almaz', () => {
    expect(reminderTriggerAt(task({ time: null }), '23:59')).toBeNull();
    expect(reminderTriggerAt(task({ reminderOffsetMin: null }), '23:59')).toBeNull();
    expect(reminderTriggerAt(task({ status: 'done' }), '23:59')).toBeNull();
    expect(reminderTriggerAt(task({ status: 'missed' }), '23:59')).toBeNull();
  });
});

function fakeGateway() {
  const scheduled = new Map<string, ReminderRequest>();
  const gateway: NotificationGateway = {
    schedule: async (r) => {
      scheduled.set(r.id, r);
    },
    cancel: async (id) => {
      scheduled.delete(id);
    },
    scheduledIds: async () => [...scheduled.keys()],
  };
  return { gateway, scheduled };
}

const texts = {
  body: (offset: number, time: string) => `${offset} dk sonra · ${time}`,
  snoozedBody: (time: string) => `Ertelendi · ${time}`,
};

describe('NotificationService', () => {
  const now = local(31, 12, 0);

  it('görevi planlar; düzenlenince eskisini değiştirir', async () => {
    const { gateway, scheduled } = fakeGateway();
    const service = createNotificationService(gateway, fixedClock(now), texts);

    await service.syncTask(task(), '23:59');
    expect(scheduled.get('task-a')).toMatchObject({
      title: 'Fizik ödevi',
      body: '15 dk sonra · 14:30',
      date: local(31, 14, 15),
    });

    await service.syncTask(task({ time: '18:00', reminderOffsetMin: 5 }), '23:59');
    expect(scheduled.size).toBe(1);
    expect(scheduled.get('task-a')!.date).toEqual(local(31, 17, 55));
  });

  it('tetik zamanı geçmişteyse kurmaz', async () => {
    const { gateway, scheduled } = fakeGateway();
    const service = createNotificationService(gateway, fixedClock(now), texts);
    await service.syncTask(task({ time: '12:10' }), '23:59');
    expect(scheduled.size).toBe(0);
  });

  it('yapılan görevin bildirimini ve ertelemesini iptal eder', async () => {
    const { gateway, scheduled } = fakeGateway();
    const service = createNotificationService(gateway, fixedClock(now), texts);
    await service.syncTask(task(), '23:59');
    await service.snooze(task());
    expect(scheduled.size).toBe(2);

    await service.syncTask(task({ status: 'done' }), '23:59');
    expect(scheduled.size).toBe(0);
  });

  it('ertele: şu andan 10 dk sonrasına kurar', async () => {
    const { gateway, scheduled } = fakeGateway();
    const service = createNotificationService(gateway, fixedClock(now), texts);
    await service.snooze(task());
    expect(scheduled.get('snooze-a')).toMatchObject({
      body: 'Ertelendi · 14:30',
      date: local(31, 12, 10),
    });
  });

  it('resyncAll eski görev bildirimlerini temizler, ertelemelere dokunmaz', async () => {
    const { gateway, scheduled } = fakeGateway();
    const service = createNotificationService(gateway, fixedClock(now), texts);
    await service.syncTask(task({ id: 'silinmis' }), '23:59');
    await service.snooze(task({ id: 'b' }));

    const count = await service.resyncAll([task(), task({ id: 'c', time: '09:00' })], '23:59');

    expect(count).toBe(1);
    expect([...scheduled.keys()].sort()).toEqual(['snooze-b', 'task-a']);
  });
});
