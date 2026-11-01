/**
 * @jest-environment node
 */
import { fixedClock } from '@/core/time/clock';
import { createTemplateRepository } from '@/features/recurring/data/templateRepository';
import {
  appliesOn,
  isoWeekday,
  parseWeekdays,
  validateRoutine,
  type RoutineDraft,
  type RoutineInput,
} from '@/features/recurring/domain/recurrence';
import { createTaskRepository } from '@/features/today/data/taskRepository';
import { openTestDb, sequentialIds } from './helpers/testDb';

// 2 Kasım 2026 Pazartesi … 7 Kasım Cumartesi, 8 Kasım Pazar.
const MON = '2026-11-02';
const WED = '2026-11-04';
const SAT = '2026-11-07';
const SUN = '2026-11-08';

const rule = (patch: Partial<Parameters<typeof appliesOn>[0]> = {}) => ({
  rule: 'daily' as const,
  weekdays: null,
  startDay: '2026-11-01',
  endDay: null,
  isActive: true,
  ...patch,
});

describe('tekrar kuralları', () => {
  it('ISO hafta gününü bulur', () => {
    expect(isoWeekday(MON)).toBe(1);
    expect(isoWeekday(SAT)).toBe(6);
    expect(isoWeekday(SUN)).toBe(7);
  });

  it('hafta içi kuralı cumartesi ve pazar örnek üretmez', () => {
    const weekdays = rule({ rule: 'weekdays' });
    expect(appliesOn(weekdays, MON)).toBe(true);
    expect(appliesOn(weekdays, SAT)).toBe(false);
    expect(appliesOn(weekdays, SUN)).toBe(false);
  });

  it('seçili günler kuralı yalnızca o günlerde çalışır', () => {
    const custom = rule({ rule: 'custom', weekdays: '1,3,5' });
    expect(appliesOn(custom, MON)).toBe(true);
    expect(appliesOn(custom, WED)).toBe(true);
    expect(appliesOn(custom, '2026-11-03')).toBe(false);
  });

  it('başlangıç/bitiş ve pasiflik sınırlarına uyar', () => {
    expect(appliesOn(rule({ startDay: WED }), MON)).toBe(false);
    expect(appliesOn(rule({ endDay: MON }), WED)).toBe(false);
    expect(appliesOn(rule({ isActive: false }), MON)).toBe(false);
  });

  it('hafta günü listesini ayrıştırır', () => {
    expect(parseWeekdays('5, 1,3,3,9')).toEqual([1, 3, 5]);
    expect(parseWeekdays(null)).toEqual([]);
  });

  it('seçili günler kuralında gün seçilmezse reddeder', () => {
    const draft: RoutineDraft = {
      title: 'Spor',
      note: '',
      time: null,
      reminderOffsetMin: 15,
      color: 'green',
      sticker: 'sneaker',
      rule: 'custom',
      weekdays: [],
    };
    expect(validateRoutine(draft)).toEqual({ ok: false, error: 'noWeekdays' });
    const ok = validateRoutine({ ...draft, weekdays: [5, 1] });
    expect(ok.ok && ok.input).toMatchObject({ weekdays: '1,5', reminderOffsetMin: null });
  });
});

describe('günlük örnek üretimi', () => {
  const input = (patch: Partial<RoutineInput> = {}): RoutineInput => ({
    title: 'Kitap oku',
    note: null,
    time: '21:00',
    reminderOffsetMin: 15,
    color: 'blue',
    sticker: 'book',
    rule: 'daily',
    weekdays: null,
    ...patch,
  });

  function setup() {
    const { db } = openTestDb();
    const deps = { clock: fixedClock(new Date(2026, 10, 2, 8, 0)), newId: sequentialIds() };
    return {
      templates: createTemplateRepository(db, deps),
      tasks: createTaskRepository(db, deps),
    };
  }

  it('şablondan o güne görev üretir', () => {
    const { templates, tasks } = setup();
    const t = templates.create(input(), '2026-11-01');

    const created = templates.generateForDay(MON);

    expect(created).toHaveLength(1);
    expect(created[0]).toMatchObject({
      title: 'Kitap oku',
      day: MON,
      time: '21:00',
      reminderOffsetMin: 15,
      color: 'blue',
      sticker: 'book',
      status: 'pending',
      templateId: t.id,
    });
    expect(tasks.listByDay(MON)).toHaveLength(1);
  });

  it('aynı gün iki açılışta çift örnek oluşmaz', () => {
    const { templates, tasks } = setup();
    templates.create(input(), '2026-11-01');

    templates.generateForDay(MON);
    const second = templates.generateForDay(MON);

    expect(second).toEqual([]);
    expect(tasks.listByDay(MON)).toHaveLength(1);
  });

  it('hafta içi rutini cumartesi görev üretmez', () => {
    const { templates, tasks } = setup();
    templates.create(input({ rule: 'weekdays' }), '2026-11-01');

    expect(templates.generateForDay(SAT)).toEqual([]);
    expect(tasks.listByDay(SAT)).toHaveLength(0);
  });

  it('silinen ya da pasif rutin yeni görev üretmez, eskiler kalır', () => {
    const { templates, tasks } = setup();
    const a = templates.create(input({ title: 'A' }), '2026-11-01');
    const b = templates.create(input({ title: 'B' }), '2026-11-01');
    templates.generateForDay(MON);

    templates.remove(a.id);
    templates.setActive(b.id, false);

    expect(templates.generateForDay(WED)).toEqual([]);
    expect(tasks.listByDay(MON)).toHaveLength(2);
  });
});
