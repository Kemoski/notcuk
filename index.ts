// Uygulamanın giriş noktası. Android, uygulama kapalıyken de JS'i arka planda
// yükleyip şunları çalıştırır; bu yüzden modül yüklenirken tanımlanmalılar:
// - Bildirim düğmeleri (src/features/today/reminderTask.ts)
// - Ana ekran widget'ı (src/features/widget/widgetTaskHandler.ts)
import 'expo-router/entry';
import { registerWidgetTaskHandler } from 'react-native-android-widget';

import './src/features/today/reminderTask';
import { widgetTaskHandler } from './src/features/widget/widgetTaskHandler';

registerWidgetTaskHandler(widgetTaskHandler);
