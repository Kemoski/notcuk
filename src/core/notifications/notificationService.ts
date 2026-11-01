import type { Task } from '@/core/db/schema';
import type { Clock } from '@/core/time/clock';
import type { DayKey } from '@/core/time/day';
import {
  SNOOZE_MINUTES,
  addMinutes,
  isReminderId,
  reminderId,
  reminderTriggerAt,
  snoozeId,
  taskStartsAt,
} from './reminder';

export interface ReminderRequest {
  id: string;
  /** Görev hatırlatmasında görevin id'si; akşam özetinde yok. */
  taskId: string | null;
  /** reminder: "Yaptım/Ertele" düğmeli, yüksek önem; summary: günlük özet kanalı. */
  kind: 'reminder' | 'summary';
  title: string;
  body: string;
  date: Date;
}

/** Bildirim altyapısına açılan kapı; uygulamada expo-notifications, testte sahte. */
export interface NotificationGateway {
  schedule(request: ReminderRequest): Promise<void>;
  cancel(id: string): Promise<void>;
  scheduledIds(): Promise<string[]>;
}

export interface ReminderTexts {
  body: (offsetMin: number, time: string) => string;
  snoozedBody: (time: string) => string;
  summaryTitle: string;
  summaryBody: (remaining: number) => string;
}

export const SUMMARY_ID = 'evening-summary';

type ReminderTask = Pick<Task, 'id' | 'title' | 'status' | 'day' | 'time' | 'reminderOffsetMin'>;

/**
 * Tüm bildirim planlaması buradan geçer (PLAN.md "Bildirim sistemi").
 * Kurallar: tetik = saat − offset; geçmişteyse kurulmaz; görev değişince
 * eskisi iptal edilip yenisi kurulur; yapılan/kaçırılan/silinen görevin
 * bildirimi iptal edilir.
 */
export function createNotificationService(
  gateway: NotificationGateway,
  clock: Clock,
  texts: ReminderTexts,
) {
  async function scheduleReminder(task: ReminderTask, dayEndTime: string): Promise<boolean> {
    const date = reminderTriggerAt(task, dayEndTime);
    if (!date || date <= clock.now()) return false;
    await gateway.schedule({
      id: reminderId(task.id),
      taskId: task.id,
      kind: 'reminder',
      title: task.title,
      body: texts.body(task.reminderOffsetMin!, task.time!),
      date,
    });
    return true;
  }

  async function cancelTask(taskId: string): Promise<void> {
    await gateway.cancel(reminderId(taskId));
    await gateway.cancel(snoozeId(taskId));
  }

  return {
    cancelTask,

    /** Görev kaydedildikten / durumu değiştikten sonra çağrılır. */
    async syncTask(task: ReminderTask, dayEndTime: string): Promise<void> {
      await cancelTask(task.id);
      await scheduleReminder(task, dayEndTime);
    },

    /**
     * Açılışta: görev bildirimlerini iptal edip bekleyen görevler için yeniden kurar.
     * Ertelenmiş bildirimlere dokunulmaz (kullanıcı bilerek ileri aldı).
     */
    async resyncAll(tasks: readonly ReminderTask[], dayEndTime: string): Promise<number> {
      const existing = await gateway.scheduledIds();
      await Promise.all(existing.filter(isReminderId).map((id) => gateway.cancel(id)));
      const results = await Promise.all(tasks.map((t) => scheduleReminder(t, dayEndTime)));
      return results.filter(Boolean).length;
    },

    /** "10 dk ertele": aynı görevi şu andan 10 dk sonrasına kurar. */
    async snooze(task: ReminderTask): Promise<void> {
      if (task.status !== 'pending' || task.time === null) return;
      await gateway.schedule({
        id: snoozeId(task.id),
        taskId: task.id,
        kind: 'reminder',
        title: task.title,
        body: texts.snoozedBody(task.time),
        date: addMinutes(clock.now(), SNOOZE_MINUTES),
      });
    },

    /**
     * Akşam özeti: bugünün özet saatine "Bugün N görevin kaldı" kurar. Metin
     * kurulduğu anda sabitlendiği için her görev değişikliğinden sonra yeniden
     * çağrılır. Kalan görev yoksa, özet kapalıysa ya da saat geçtiyse kurulmaz.
     */
    async syncEveningSummary(params: {
      summaryTime: string | null;
      today: DayKey;
      remaining: number;
      dayEndTime: string;
    }): Promise<boolean> {
      await gateway.cancel(SUMMARY_ID);
      const { summaryTime, today, remaining, dayEndTime } = params;
      if (summaryTime === null || remaining === 0) return false;
      const date = taskStartsAt(today, summaryTime, dayEndTime);
      if (date <= clock.now()) return false;
      await gateway.schedule({
        id: SUMMARY_ID,
        taskId: null,
        kind: 'summary',
        title: texts.summaryTitle,
        body: texts.summaryBody(remaining),
        date,
      });
      return true;
    },
  };
}

export type NotificationService = ReturnType<typeof createNotificationService>;
