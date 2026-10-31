import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { PostItCard } from '@/core/components/PostItCard';
import { StickerIcon } from '@/core/components/StickerIcon';
import { colors } from '@/core/theme/colors';
import { makeStyles } from '@/core/theme/theme';
import { fonts } from '@/core/theme/typography';
import { useClock } from '@/core/time/ClockContext';
import { useToday } from '@/core/time/dayStore';
import {
  combineDayAndTime,
  formatDayTitle,
  fromDayKey,
  isPastDay,
  toDayKey,
  toTimeString,
  type DayKey,
} from '@/core/time/day';
import { DEFAULT_REMINDER_OFFSET } from '@/core/notifications/reminder';
import { getReminderPermissions } from '@/core/notifications/permissions';
import { useSettingsStore } from '@/features/settings/store';
import { taskRepository } from '@/features/today/data/repository';
import { taskCommands } from '@/features/today/taskCommands';
import {
  TITLE_MAX_LENGTH,
  draftFromTask,
  validateDraft,
  type DraftError,
  type TaskDraft,
} from '@/features/today/domain/task';
import { useTodayStore } from '@/features/today/store';
import { tr } from '@/i18n/tr';
import { ColorPicker } from './components/ColorPicker';
import { Chip, Field, FieldLabel, PrimaryButton, Sheet } from './components/EditorParts';
import { ReminderPicker } from './components/ReminderPicker';
import { StickerPicker } from './components/StickerPicker';

interface TaskEditorScreenProps {
  /** 'new' ya da açılacak görevin id'si. */
  taskId: string;
  /** Yeni görev için başlangıç günü. */
  initialDay?: DayKey;
}

export function TaskEditorScreen({ taskId, initialDay }: TaskEditorScreenProps) {
  const styles = useStyles();
  const clock = useClock();
  const today = useToday();
  const selectDay = useTodayStore((s) => s.selectDay);
  const isNew = taskId === 'new';

  const defaultReminder = useSettingsStore(
    (s) => s.settings?.defaultReminderOffset ?? DEFAULT_REMINDER_OFFSET,
  );

  const [draft, setDraft] = useState<TaskDraft | null>(() => {
    if (isNew) {
      const day = initialDay && !isPastDay(initialDay, today) ? initialDay : today;
      return {
        title: '',
        note: '',
        day,
        time: null,
        reminderOffsetMin: defaultReminder,
        sticker: null,
        color: 'yellow',
      };
    }
    const task = taskRepository.getById(taskId);
    return task ? draftFromTask(task) : null;
  });
  // Açılıştaki güne göre belirlenir; geçmiş günün görevi yalnızca görüntülenir.
  const [readOnly] = useState(() => !isNew && !!draft && isPastDay(draft.day, today));
  const [error, setError] = useState<DraftError | null>(null);

  if (!draft) {
    return (
      <Sheet>
        <Text style={styles.heading}>{tr.editor.notFound}</Text>
      </Sheet>
    );
  }

  const update = (patch: Partial<TaskDraft>) => {
    setDraft({ ...draft, ...patch });
    setError(null);
  };

  const pickDay = () =>
    DateTimePickerAndroid.open({
      value: fromDayKey(draft.day),
      mode: 'date',
      minimumDate: fromDayKey(today),
      onChange: (event, date) => {
        if (event.type === 'set' && date) update({ day: toDayKey(date) });
      },
    });

  const pickTime = () =>
    DateTimePickerAndroid.open({
      value: draft.time ? combineDayAndTime(draft.day, draft.time) : clock.now(),
      mode: 'time',
      is24Hour: true,
      onChange: (event, date) => {
        if (event.type !== 'set' || !date) return;
        // Saatsiz göreve ilk kez saat eklenince varsayılan hatırlatma gelir.
        const firstTime = draft.time === null && draft.reminderOffsetMin === null;
        update({
          time: toTimeString(date),
          reminderOffsetMin: firstTime ? defaultReminder : draft.reminderOffsetMin,
        });
      },
    });

  const save = async () => {
    const result = validateDraft(draft);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    if (isNew) taskCommands.create(result.input);
    else taskCommands.update(taskId, result.input);
    selectDay(result.input.day === today ? null : result.input.day);

    // İlk hatırlatmalı görevde, sistem izninden önce kısa bir açıklama gösterilir.
    const needsPermission =
      result.input.reminderOffsetMin !== null &&
      (await getReminderPermissions().catch(() => null))?.notifications === 'undetermined';
    if (needsPermission) router.replace('/notification-permission');
    else router.back();
  };

  if (readOnly) {
    return (
      <Sheet>
        <Text style={styles.heading} accessibilityRole="header">
          {tr.editor.viewTitle}
        </Text>
        <PostItCard color={draft.color} tilt={-1} contentStyle={styles.note}>
          <Text style={styles.titleText}>{draft.title}</Text>
          <Text style={[styles.noteText, !draft.note && styles.muted]}>
            {draft.note || tr.editor.noNote}
          </Text>
          {draft.sticker && (
            <View style={styles.sticker} pointerEvents="none">
              <StickerIcon name={draft.sticker} size={48} />
            </View>
          )}
        </PostItCard>
        <View style={styles.chips}>
          <Chip label={formatDayTitle(draft.day, today)} />
          {draft.time && <Chip label={draft.time} />}
        </View>
        <Text style={styles.notice}>{tr.editor.readOnlyNotice}</Text>
        <View style={styles.actions}>
          <PrimaryButton label={tr.editor.close} onPress={() => router.back()} />
        </View>
      </Sheet>
    );
  }

  return (
    <Sheet>
      <Text style={styles.heading} accessibilityRole="header">
        {isNew ? tr.editor.newTitle : tr.editor.editTitle}
      </Text>

      <PostItCard color={draft.color} tilt={-1} contentStyle={styles.note}>
        <TextInput
          value={draft.title}
          onChangeText={(title) => update({ title })}
          placeholder={tr.editor.titlePlaceholder}
          placeholderTextColor={colors.inkSoft}
          maxLength={TITLE_MAX_LENGTH}
          autoFocus={isNew}
          multiline
          submitBehavior="blurAndSubmit"
          style={[styles.titleText, styles.input]}
        />
        <TextInput
          value={draft.note}
          onChangeText={(note) => update({ note })}
          placeholder={tr.editor.notePlaceholder}
          placeholderTextColor={colors.inkSoft}
          multiline
          style={[styles.noteText, styles.input]}
        />
        <Text style={styles.counter}>
          {draft.title.length}/{TITLE_MAX_LENGTH}
        </Text>
        {draft.sticker && (
          <View style={styles.sticker} pointerEvents="none">
            <StickerIcon name={draft.sticker} size={48} />
          </View>
        )}
      </PostItCard>

      <Field label={tr.editor.day}>
        <Chip label={formatDayTitle(draft.day, today)} onPress={pickDay} />
      </Field>

      <Field label={tr.editor.time}>
        {draft.time && <Chip label={tr.editor.removeTime} onPress={() => update({ time: null })} />}
        <Chip label={draft.time ?? tr.editor.addTime} onPress={pickTime} strong={!!draft.time} />
      </Field>

      {draft.time && (
        <View style={styles.stacked}>
          <FieldLabel>{tr.editor.reminder}</FieldLabel>
          <ReminderPicker
            value={draft.reminderOffsetMin}
            onChange={(reminderOffsetMin) => update({ reminderOffsetMin })}
          />
        </View>
      )}

      <Field label={tr.editor.color}>
        <ColorPicker value={draft.color} onChange={(color) => update({ color })} />
      </Field>

      <View style={styles.stacked}>
        <FieldLabel>{tr.editor.sticker}</FieldLabel>
        <StickerPicker value={draft.sticker} onChange={(sticker) => update({ sticker })} />
      </View>

      {error && <Text style={styles.error}>{tr.editor.errors[error]}</Text>}

      <View style={styles.actions}>
        <Pressable
          onPress={() => router.back()}
          style={styles.secondary}
          accessibilityRole="button"
        >
          <Text style={styles.secondaryText}>{tr.common.cancel}</Text>
        </Pressable>
        <PrimaryButton label={tr.common.save} onPress={save} />
      </View>
    </Sheet>
  );
}

const useStyles = makeStyles((t) => ({
  heading: { fontSize: 38, lineHeight: 42, fontFamily: fonts.hand, color: t.text },
  note: { minHeight: 150, paddingBottom: 24 },
  input: { padding: 0 },
  titleText: { fontSize: 30, lineHeight: 34, fontFamily: fonts.hand, color: colors.ink },
  noteText: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 21,
    fontFamily: fonts.body,
    color: colors.ink,
    textAlignVertical: 'top',
  },
  muted: { color: colors.inkSoft },
  counter: {
    position: 'absolute',
    left: 18,
    bottom: 6,
    fontSize: 11,
    fontFamily: fonts.bodyBold,
    color: colors.inkSoft,
  },
  stacked: { gap: 10 },
  sticker: { position: 'absolute', top: -16, right: -8, transform: [{ rotate: '10deg' }] },
  chips: { flexDirection: 'row', gap: 8 },
  notice: { fontSize: 14, fontFamily: fonts.bodyBold, color: t.textSoft },
  error: { fontSize: 15, fontFamily: fonts.bodyHeavy, color: colors.missed },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 8 },
  secondary: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 18 },
  secondaryText: { fontSize: 16, fontFamily: fonts.bodyBold, color: t.textSoft },
}));
