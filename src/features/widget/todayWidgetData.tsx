import { requestWidgetUpdate } from 'react-native-android-widget';

import { systemClock } from '@/core/time/clock';
import { logicalToday } from '@/core/time/logicalDay';
import { settingsRepository } from '@/features/settings/data/repository';
import { taskRepository } from '@/features/today/data/repository';
import { buildWidgetModel, type WidgetModel } from './domain/widgetModel';
import { TODAY_WIDGET_NAME, TodayWidget } from './TodayWidget';

/**
 * Widget için bugünün verisi. Widget, uygulama hiç açılmadan (veritabanı henüz
 * kurulmadan) eklenebilir; o durumda null döner ve "bir kez aç" yazılır.
 */
export function loadTodayWidgetModel(): WidgetModel | null {
  try {
    const { dayEndTime } = settingsRepository.get();
    const today = logicalToday(systemClock.now(), dayEndTime);
    return buildWidgetModel(taskRepository.listByDay(today));
  } catch {
    return null;
  }
}

export function renderTodayWidget() {
  return <TodayWidget model={loadTodayWidgetModel()} />;
}

/** Görevler değişince ana ekrandaki widget'ları tazeler (widget yoksa bir şey yapmaz). */
export function updateTodayWidget(): Promise<void> {
  return requestWidgetUpdate({ widgetName: TODAY_WIDGET_NAME, renderWidget: renderTodayWidget });
}
