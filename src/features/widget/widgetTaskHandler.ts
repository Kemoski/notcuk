import type { WidgetTaskHandlerProps } from 'react-native-android-widget';

import { TODAY_WIDGET_NAME } from './TodayWidget';
import { renderTodayWidget } from './todayWidgetData';

/**
 * Android widget'ı eklediğinde, periyodik güncellemede (30 dk) ve boyutu
 * değiştiğinde JS'i arka planda yükleyip bunu çağırır (bkz. index.ts).
 * Dokunma "OPEN_APP" ile doğrudan uygulamayı açar; burada işlenecek tık yok.
 */
export async function widgetTaskHandler(props: WidgetTaskHandlerProps): Promise<void> {
  if (props.widgetInfo.widgetName !== TODAY_WIDGET_NAME) return;
  switch (props.widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED':
      props.renderWidget(renderTodayWidget());
      break;
    default:
      break;
  }
}
