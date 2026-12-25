import { useCallback, useEffect, useRef, useState } from 'react';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type {
  EventPayload,
  PaginatorState,
  ReminderFilters,
  ReminderResponseData,
} from 'stream-chat';

import { nowNs } from 'stream-chat';

import { useChatContext } from '../contexts/chatContext/ChatContext';

const selector = (nextValue: PaginatorState<ReminderResponseData>) =>
  ({
    isLoading: nextValue.isLoading,
    items: nextValue.items,
  }) as const;

const sortRemindersByDate = (reminders: ReminderResponseData[]) => {
  return reminders.sort((a, b) => {
    if (a.remind_at == null || b.remind_at == null) {
      return 0; // Keep the original order when either remind_at is missing
    }
    return a.remind_at - b.remind_at;
  });
};

const isReminderOverdue = (reminder?: ReminderResponseData) => {
  return reminder?.remind_at != null && reminder.remind_at < nowNs();
};

const isReminderUpcoming = (reminder?: ReminderResponseData) => {
  return reminder?.remind_at != null && reminder.remind_at > nowNs();
};

const showAllReminders = (filters?: ReminderFilters) => {
  return filters && Object.keys(filters).length === 0;
};

/**
 * Queries reminders from the client and keeps the list in sync with reminder events.
 *
 * @returns The reminders as `data`, `isLoading`, `loadNext` to fetch the next page and `setData`.
 */
export const useQueryReminders = () => {
  const { client } = useChatContext();
  const { isLoading, items } = useStateStore(client.reminders.paginator.state, selector);
  const [data, setData] = useState<ReminderResponseData[]>(items ?? []);
  // The paginator does not handle deletions and updates, so they are cached to keep stale
  // reminders out of the list.
  const deletedOrUpdatedRemindersCache = useRef<Record<string, ReminderResponseData>>({});

  useEffect(() => {
    setData((prevData) => {
      if (!items) {
        return prevData;
      }
      const newData: ReminderResponseData[] = [];
      items.forEach((reminder) => {
        if (prevData.includes(reminder)) {
          newData.push(reminder);
        } else {
          if (!deletedOrUpdatedRemindersCache.current[reminder.message_id]) {
            newData.push(reminder);
          }
        }
      });
      return newData;
    });
  }, [items, client.reminders.paginator.filters]);

  useEffect(() => {
    const handleReminderDeleted = (event: EventPayload<'reminder.deleted'>) => {
      if (!event.reminder?.message_id) {
        return;
      }
      deletedOrUpdatedRemindersCache.current[event.reminder.message_id] = event.reminder;
      setData((prevData) => {
        return prevData.filter((item) => item.message_id !== event.reminder?.message_id);
      });
    };

    const handleReminderCreated = (event: EventPayload<'reminder.created'>) => {
      setData((prevData) => {
        if (!event.reminder) {
          return prevData;
        }
        const updatedData = [...prevData, event.reminder];
        return sortRemindersByDate(updatedData);
      });
    };

    const handleReminderUpdated = (event: EventPayload<'reminder.updated'>) => {
      const { reminder } = event;
      if (!reminder || showAllReminders(client.reminders.paginator.filters)) {
        return; // Nothing to update without a reminder, or when the filters match everything
      }
      deletedOrUpdatedRemindersCache.current[reminder.message_id] = reminder;
      setData((prevData) => {
        const existingReminder = prevData.find((item) => item.message_id === reminder?.message_id);
        if (!existingReminder) {
          return prevData;
        }

        if (existingReminder.remind_at != null && event.reminder?.remind_at == null) {
          return prevData.filter((item) => item.message_id !== event.reminder?.message_id);
        }
        if (existingReminder.remind_at == null && event.reminder?.remind_at != null) {
          return prevData.filter((item) => item.message_id !== event.reminder?.message_id);
        }
        if (isReminderOverdue(existingReminder) && !isReminderOverdue(event.reminder)) {
          return prevData.filter((item) => item.message_id !== event.reminder?.message_id);
        }
        if (isReminderUpcoming(existingReminder) && !isReminderUpcoming(event.reminder)) {
          return prevData.filter((item) => item.message_id !== event.reminder?.message_id);
        }

        return prevData;
      });
    };

    const listeners = [
      client.on('reminder.created', handleReminderCreated),
      client.on('reminder.deleted', handleReminderDeleted),
      client.on('reminder.updated', handleReminderUpdated),
    ];

    return () => {
      listeners.forEach((l) => l.unsubscribe());
    };
  }, [client]);

  const loadNext = useCallback(async () => {
    await client.reminders.queryNextReminders();
  }, [client.reminders]);

  return {
    data,
    isLoading,
    loadNext,
    setData,
  };
};
