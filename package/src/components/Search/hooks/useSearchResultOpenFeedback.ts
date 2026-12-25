import type { SearchControllerState, StreamChat } from 'stream-chat';

import { useChatContext } from '../../../contexts/chatContext/ChatContext';
import { useSearchContext } from '../../../contexts/searchContext/SearchContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import { useStableCallback } from '../../../hooks/useStableCallback';
import { getNotificationTargetTag } from '../../Notifications/notificationTarget';
import { useResolvedNotificationTarget } from '../../Notifications/NotificationTargetContext';

/** How long an open may take before "Opening…" shows, so a fast open does not flash it. */
export const SEARCH_RESULT_OPENING_DELAY_MS = 500;

/** Tags the snackbars of an open, so the next open can remove them. */
export const SEARCH_RESULT_OPEN_NOTIFICATION_TAG = 'search-result-open';

/**
 * Opens a search result. `isLatest` returns false once another result was opened or search exited,
 * and an open that navigates after a request checks it first.
 */
export type SearchResultOpen = (isLatest: () => boolean) => Promise<unknown>;

export type RunSearchResultOpen = (open: SearchResultOpen) => Promise<void>;

const latestOpenByClient = new WeakMap<StreamChat, number>();

const isActiveSelector = ({ isActive }: SearchControllerState) => ({ isActive });

const removeOpenNotifications = (client: StreamChat) => {
  client.notifications.notifications
    .filter(({ tags }) => tags?.includes(SEARCH_RESULT_OPEN_NOTIFICATION_TAG))
    .forEach(({ id }) => client.notifications.remove(id));
};

/** Keeps an open that is still running from changing the screen, and removes its snackbars. */
export const cancelSearchResultOpen = (client: StreamChat) => {
  latestOpenByClient.set(client, (latestOpenByClient.get(client) ?? 0) + 1);
  removeOpenNotifications(client);
};

/**
 * Returns a function that opens a search result and shows "Opening…" while it takes long, and
 * "Couldn't open" with "Try again" when it fails. A new open replaces the snackbars of the one
 * before it, and an open shows nothing once search has exited.
 *
 * @param emitter Names the caller in the notifications.
 * @returns The function that runs an open. It never rejects.
 */
export const useSearchResultOpenFeedback = (emitter: string): RunSearchResultOpen => {
  const { client } = useChatContext();
  const { searchController } = useSearchContext();
  const { t } = useTranslationContext();
  const hostId = useResolvedNotificationTarget({ panel: 'search' })?.hostId;

  const runOpen: RunSearchResultOpen = useStableCallback(async (open: SearchResultOpen) => {
    cancelSearchResultOpen(client);
    const openId = latestOpenByClient.get(client);

    const tags = [SEARCH_RESULT_OPEN_NOTIFICATION_TAG, getNotificationTargetTag('search', hostId)];
    let hasSearchExited = !searchController.isActive;
    const isLatest = () => latestOpenByClient.get(client) === openId && !hasSearchExited;

    let openingId: string | undefined;
    const openingTimeout = setTimeout(() => {
      if (!isLatest()) return;
      openingId = client.notifications.add({
        message: t('search.openingResult.text', 'Opening…'),
        options: { duration: 0, severity: 'loading', tags },
        origin: { emitter },
      });
    }, SEARCH_RESULT_OPENING_DELAY_MS);
    const removeOpening = () => {
      clearTimeout(openingTimeout);
      if (openingId) client.notifications.remove(openingId);
      openingId = undefined;
    };
    const unsubscribe = searchController.state.subscribeWithSelector(
      isActiveSelector,
      ({ isActive }) => {
        if (isActive) return;
        hasSearchExited = true;
        removeOpening();
      },
    );

    try {
      await open(isLatest);
      removeOpening();
    } catch (error) {
      removeOpening();
      if (!isLatest()) return;
      client.notifications.add({
        message: t('search.openResultFailed.text', "Couldn't open"),
        options: {
          actions: [
            {
              handler: () => {
                void runOpen(open);
              },
              label: t('common.tryAgain.label', 'Try again'),
            },
          ],
          duration: 0,
          originalError: error instanceof Error ? error : new Error(String(error)),
          severity: 'error',
          tags,
        },
        origin: { emitter },
      });
    } finally {
      unsubscribe();
    }
  });

  return runOpen;
};
