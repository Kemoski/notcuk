import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';

import { setupReminderChannel } from '@/core/notifications/expoGateway';
import { tr } from '@/i18n/tr';
import { handleReminderResponse } from './reminderActions';

// Uygulama açıkken gelen hatırlatma da ekranın üstünde görünsün.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** Kanal + düğmeli kategori kurulumu ve uygulama açıkken düğme yanıtları. */
export function useReminderSetup() {
  useEffect(() => {
    setupReminderChannel({
      channelName: tr.notifications.channelName,
      summaryChannelName: tr.notifications.summaryChannelName,
      doneAction: tr.notifications.doneAction,
      snoozeAction: tr.notifications.snoozeAction,
    }).catch(() => undefined);

    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      handleReminderResponse(response).catch(() => undefined);
    });
    return () => sub.remove();
  }, []);
}
