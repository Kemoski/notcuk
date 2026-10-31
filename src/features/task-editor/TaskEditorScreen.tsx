import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { PaperBackground } from '@/core/components/PaperBackground';
import { PostItCard } from '@/core/components/PostItCard';
import { colors, shadows } from '@/core/theme/colors';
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
import { taskRepository } from '@/features/today/data/repository';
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

interface TaskEditorScreenProps {
  /** 'new' ya da açılacak görevin id'si. */
  taskId: string;
  /** Yeni görev için başlangıç günü. */
  initialDay?: DayKey;
}

export function TaskEditorScreen({ taskId, initialDay }: TaskEditorScreenProps) {
  const clock = useClock();
  const today = useToday();
  const selectDay = useTodayStore((s) => s.selectDay);
  const isNew = taskId === 'new';

  const [draft, setDraft] = useState<TaskDraft | null>(() => {
    if (isNew) {
      const day = initialDay && !isPastDay(initialDay, today) ? initialDay : today;
      return { title: '', note: '', day, time: null, color: 'yellow' };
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
        if (event.type === 'set' && date) update({ time: toTimeString(date) });
      },
    });

  const save = () => {
    const result = validateDraft(draft);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    if (isNew) taskRepository.create(result.input);
    else taskRepository.update(taskId, result.input);
    selectDay(result.input.day === today ? null : result.input.day);
    router.back();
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
      </PostItCard>

      <Field label={tr.editor.day}>
        <Chip label={formatDayTitle(draft.day, today)} onPress={pickDay} />
      </Field>

      <Field label={tr.editor.time}>
        {draft.time && <Chip label={tr.editor.removeTime} onPress={() => update({ time: null })} />}
        <Chip label={draft.time ?? tr.editor.addTime} onPress={pickTime} strong={!!draft.time} />
      </Field>

      <Field label={tr.editor.color}>
        <ColorPicker value={draft.color} onChange={(color) => update({ color })} />
      </Field>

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

function Sheet({ children }: { children: ReactNode }) {
  return (
    <View style={styles.sheet}>
      <PaperBackground />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </View>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.fieldValue}>{children}</View>
    </View>
  );
}

function Chip({
  label,
  onPress,
  strong,
}: {
  label: string;
  onPress?: () => void;
  strong?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={styles.chip}
      accessibilityRole={onPress ? 'button' : 'text'}
    >
      <Text style={[styles.chipText, strong && styles.chipStrong]}>{label}</Text>
    </Pressable>
  );
}

function PrimaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.primary} accessibilityRole="button">
      <Text style={styles.primaryText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: colors.paper },
  content: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 40, gap: 18 },
  heading: { fontSize: 38, lineHeight: 42, fontFamily: fonts.hand, color: colors.ink },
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
  field: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  fieldValue: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontSize: 15, fontFamily: fonts.bodyHeavy, color: colors.ink },
  chips: { flexDirection: 'row', gap: 8 },
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 22,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  chipText: { fontSize: 15, fontFamily: fonts.bodyBold, color: colors.ink },
  chipStrong: { fontFamily: fonts.bodyHeavy },
  notice: { fontSize: 14, fontFamily: fonts.bodyBold, color: colors.inkSoft },
  error: { fontSize: 15, fontFamily: fonts.bodyHeavy, color: colors.missed },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 8 },
  secondary: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 18 },
  secondaryText: { fontSize: 16, fontFamily: fonts.bodyBold, color: colors.inkSoft },
  primary: {
    minHeight: 52,
    justifyContent: 'center',
    paddingHorizontal: 32,
    borderRadius: 26,
    backgroundColor: colors.ink,
    boxShadow: shadows.card,
  },
  primaryText: { fontSize: 16, fontFamily: fonts.bodyHeavy, color: colors.postIt.yellow },
});
