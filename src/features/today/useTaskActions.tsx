import { useCallback, useState } from 'react';

import { Snackbar } from '@/core/components/Snackbar';
import type { Task } from '@/core/db/schema';
import type { DayKey } from '@/core/time/day';
import { tr } from '@/i18n/tr';
import { taskRepository } from './data/repository';
import { InvalidTransitionError } from './domain/statusMachine';
import { useTodayStore } from './store';

interface SnackbarState {
  message: string;
  actionLabel: string;
  onAction: () => void;
  key: number;
}

/** Görev kartı eylemleri ve her birinin 4 sn'lik "Geri al" çubuğu. */
export function useTaskActions(today: DayKey) {
  const selectDay = useTodayStore((s) => s.selectDay);
  const [snackbar, setSnackbar] = useState<SnackbarState | null>(null);
  const dismiss = useCallback(() => setSnackbar(null), []);

  const show = (message: string, actionLabel: string, onAction: () => void) =>
    setSnackbar((prev) => ({ message, actionLabel, onAction, key: (prev?.key ?? 0) + 1 }));

  /** Gün bu arada bittiyse geçiş reddedilir; ekran zaten yeni günü gösterecek. */
  const safely = (action: () => void) => {
    try {
      action();
    } catch (e) {
      if (!(e instanceof InvalidTransitionError)) throw e;
    }
  };

  const toggle = (task: Task) =>
    safely(() => {
      if (task.status === 'done') {
        taskRepository.uncheck(task.id, today);
        return;
      }
      taskRepository.check(task.id, today);
      show(tr.today.taskDone, tr.common.undo, () =>
        safely(() => taskRepository.uncheck(task.id, today)),
      );
    });

  const remove = (task: Task) => {
    const removed = taskRepository.remove(task.id);
    if (removed) {
      show(tr.today.taskDeleted, tr.common.undo, () => taskRepository.restore(removed));
    }
  };

  const carry = (task: Task) =>
    safely(() => {
      taskRepository.carryToToday(task.id, today);
      show(tr.today.carried, tr.today.goToToday, () => selectDay(null));
    });

  const snackbarElement = snackbar && (
    <Snackbar
      message={snackbar.message}
      actionLabel={snackbar.actionLabel}
      onAction={() => {
        snackbar.onAction();
        dismiss();
      }}
      onDismiss={dismiss}
      showKey={snackbar.key}
    />
  );

  return { toggle, remove, carry, snackbar: snackbarElement };
}
