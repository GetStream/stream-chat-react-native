import { useCallback } from 'react';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { Notification, NotificationManagerState } from 'stream-chat';

import { hasSystemNotificationTag } from './useNotificationApi';

import { useChatContext } from '../../../contexts/chatContext/ChatContext';

export type UseSystemNotificationsFilter = (notification: Notification) => boolean;

export type UseSystemNotificationsOptions = {
  /** Additional filter applied to system-tagged notifications. */
  filter?: UseSystemNotificationsFilter;
};

/**
 * Subscribes to notifications tagged as system notifications.
 *
 * @param options.filter Additional filter applied to system-tagged notifications.
 * @returns The matching notifications.
 */
export const useSystemNotifications = (options?: UseSystemNotificationsOptions): Notification[] => {
  const { client } = useChatContext();
  const selector = useCallback(
    (state: NotificationManagerState) => {
      const withSystemTag = state.notifications.filter(hasSystemNotificationTag);
      return {
        notifications: options?.filter ? withSystemTag.filter(options.filter) : withSystemTag,
      };
    },
    [options?.filter],
  );

  const { notifications } = useStateStore(client.notifications.store, selector);

  return notifications;
};
