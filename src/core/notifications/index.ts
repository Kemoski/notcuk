import { systemClock } from '@/core/time/clock';
import { tr } from '@/i18n/tr';
import { expoGateway } from './expoGateway';
import { createNotificationService } from './notificationService';

export const notificationService = createNotificationService(expoGateway, systemClock, {
  body: tr.notifications.body,
  snoozedBody: tr.notifications.snoozedBody,
  summaryTitle: tr.notifications.summaryTitle,
  summaryBody: tr.notifications.summaryBody,
});
