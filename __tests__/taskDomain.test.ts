import type { Task } from '@/core/db/schema';
import { splitForDisplay, validateDraft, type TaskDraft } from '@/features/today/domain/task';

const draft = (patch: Partial<TaskDraft> = {}): TaskDraft => ({
  title: 'Fizik ödevi',
  note: '',
  day: '2026-10-31',
  time: null,
  reminderOffsetMin: null,
  sticker: null,
  color: 'yellow',
  ...patch,
});

describe('validateDraft', () => {
  it('başlığı ve notu kırpar, boş notu null yapar', () => {
    const result = validateDraft(draft({ title: '  Fizik ödevi  ', note: '   ' }));
    expect(result).toEqual({
      ok: true,
      input: {
        title: 'Fizik ödevi',
        note: null,
        day: '2026-10-31',
        time: null,
        reminderOffsetMin: null,
        color: 'yellow',
        sticker: null,
      },
    });
  });

  it("bilinen sticker'ı saklar, bilinmeyeni düşürür", () => {
    const cat = validateDraft(draft({ sticker: 'cat' }));
    expect(cat.ok && cat.input.sticker).toBe('cat');
    const unknown = validateDraft({ ...draft(), sticker: 'mickey' as never });
    expect(unknown.ok && unknown.input.sticker).toBeNull();
  });

  it('saatsiz göreve hatırlatma kaydetmez', () => {
    const result = validateDraft(draft({ time: null, reminderOffsetMin: 15 }));
    expect(result.ok && result.input.reminderOffsetMin).toBeNull();
    const timed = validateDraft(draft({ time: '14:30', reminderOffsetMin: 15 }));
    expect(timed.ok && timed.input.reminderOffsetMin).toBe(15);
  });

  it('boş başlığı reddeder', () => {
    expect(validateDraft(draft({ title: '   ' }))).toEqual({ ok: false, error: 'titleRequired' });
  });

  it('80 karakteri geçen başlığı reddeder', () => {
    expect(validateDraft(draft({ title: 'a'.repeat(80) })).ok).toBe(true);
    expect(validateDraft(draft({ title: 'a'.repeat(81) }))).toEqual({
      ok: false,
      error: 'titleTooLong',
    });
  });

  it('bozuk saati reddeder', () => {
    expect(validateDraft(draft({ time: '25:00' }))).toEqual({ ok: false, error: 'invalidTime' });
  });
});

describe('splitForDisplay', () => {
  const task = (id: string, sortOrder: number, time: string | null): Task => ({
    id,
    title: id,
    note: null,
    day: '2026-10-31',
    time,
    reminderOffsetMin: null,
    status: 'pending',
    sortOrder,
    color: 'yellow',
    sticker: null,
    templateId: null,
    carriedFromId: null,
    notificationId: null,
    createdAt: 0,
    completedAt: null,
  });

  it('saatlileri saate göre üste, saatsizleri sıra numarasına göre alta koyar', () => {
    const { timed, untimed } = splitForDisplay([
      task('c', 0, null),
      task('b', 1, '14:30'),
      task('a', 2, '09:00'),
      task('d', 3, null),
      task('e', -1, null),
    ]);
    expect(timed.map((t) => t.id)).toEqual(['a', 'b']);
    expect(untimed.map((t) => t.id)).toEqual(['e', 'c', 'd']);
  });
});
