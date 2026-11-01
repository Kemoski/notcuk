import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';

import { PostItCard } from '@/core/components/PostItCard';
import { StickerIcon } from '@/core/components/StickerIcon';
import { DEFAULT_REMINDER_OFFSET } from '@/core/notifications/reminder';
import { colors } from '@/core/theme/colors';
import { makeStyles } from '@/core/theme/theme';
import { fonts } from '@/core/theme/typography';
import { useClock } from '@/core/time/ClockContext';
import { combineDayAndTime, toTimeString } from '@/core/time/day';
import { useToday } from '@/core/time/dayStore';
import { useSettingsStore } from '@/features/settings/store';
import { ColorPicker } from '@/features/task-editor/components/ColorPicker';
import {
  Chip,
  Field,
  FieldLabel,
  PrimaryButton,
  Sheet,
} from '@/features/task-editor/components/EditorParts';
import { ReminderPicker } from '@/features/task-editor/components/ReminderPicker';
import { StickerPicker } from '@/features/task-editor/components/StickerPicker';
import { TITLE_MAX_LENGTH } from '@/features/today/domain/task';
import { tr } from '@/i18n/tr';
import { RulePicker } from './components/RulePicker';
import { templateRepository } from './data/repository';
import {
  draftFromTemplate,
  validateRoutine,
  type RoutineDraft,
  type RoutineError,
} from './domain/recurrence';
import { routineCommands } from './routineCommands';

export function RoutineEditorScreen({ routineId }: { routineId: string }) {
  const styles = useStyles();
  const clock = useClock();
  const today = useToday();
  const isNew = routineId === 'new';
  const defaultReminder = useSettingsStore(
    (s) => s.settings?.defaultReminderOffset ?? DEFAULT_REMINDER_OFFSET,
  );

  const [draft, setDraft] = useState<RoutineDraft | null>(() => {
    if (isNew) {
      return {
        title: '',
        note: '',
        time: null,
        reminderOffsetMin: defaultReminder,
        color: 'blue',
        sticker: null,
        rule: 'daily',
        weekdays: [],
      };
    }
    const template = templateRepository.getById(routineId);
    return template ? draftFromTemplate(template) : null;
  });
  const [error, setError] = useState<RoutineError | null>(null);

  if (!draft) {
    return (
      <Sheet>
        <Text style={styles.heading}>{tr.editor.notFound}</Text>
      </Sheet>
    );
  }

  const update = (patch: Partial<RoutineDraft>) => {
    setDraft({ ...draft, ...patch });
    setError(null);
  };

  const pickTime = () =>
    DateTimePickerAndroid.open({
      value: draft.time ? combineDayAndTime(today, draft.time) : clock.now(),
      mode: 'time',
      is24Hour: true,
      onChange: (event, date) => {
        if (event.type !== 'set' || !date) return;
        const firstTime = draft.time === null && draft.reminderOffsetMin === null;
        update({
          time: toTimeString(date),
          reminderOffsetMin: firstTime ? defaultReminder : draft.reminderOffsetMin,
        });
      },
    });

  const save = () => {
    const result = validateRoutine(draft);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    if (isNew) routineCommands.create(result.input, today);
    else routineCommands.update(routineId, result.input, today);
    router.back();
  };

  const remove = () =>
    Alert.alert(tr.routines.removeConfirmTitle, tr.routines.removeConfirmBody, [
      { text: tr.common.cancel, style: 'cancel' },
      {
        text: tr.common.delete,
        style: 'destructive',
        onPress: () => {
          routineCommands.remove(routineId);
          router.back();
        },
      },
    ]);

  const errorText =
    error === 'noWeekdays' ? tr.routines.errors.noWeekdays : error && tr.editor.errors[error];

  return (
    <Sheet>
      <Text style={styles.heading} accessibilityRole="header">
        {isNew ? tr.routines.newTitle : tr.routines.editTitle}
      </Text>

      <PostItCard color={draft.color} tilt={1} contentStyle={styles.note}>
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
        {draft.sticker && (
          <View style={styles.sticker} pointerEvents="none">
            <StickerIcon name={draft.sticker} size={48} />
          </View>
        )}
      </PostItCard>

      <View style={styles.stacked}>
        <FieldLabel>{tr.routines.repeat}</FieldLabel>
        <RulePicker
          rule={draft.rule}
          weekdays={draft.weekdays}
          onChange={(rule, weekdays) => update({ rule, weekdays })}
        />
      </View>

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

      {errorText && <Text style={styles.error}>{errorText}</Text>}

      <View style={styles.actions}>
        {!isNew && (
          <Pressable onPress={remove} style={styles.secondary} accessibilityRole="button">
            <Text style={styles.removeText}>{tr.routines.remove}</Text>
          </Pressable>
        )}
        <View style={styles.spacer} />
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
  note: { minHeight: 120, paddingBottom: 20 },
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
  sticker: { position: 'absolute', top: -16, right: -8, transform: [{ rotate: '10deg' }] },
  stacked: { gap: 10 },
  error: { fontSize: 15, fontFamily: fonts.bodyHeavy, color: colors.missed },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  spacer: { flex: 1 },
  secondary: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 12 },
  secondaryText: { fontSize: 16, fontFamily: fonts.bodyBold, color: t.textSoft },
  removeText: { fontSize: 15, fontFamily: fonts.bodyHeavy, color: colors.missed },
}));
