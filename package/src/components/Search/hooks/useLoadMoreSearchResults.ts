import { useEffect, useRef } from 'react';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { SearchSource, SearchSourceState } from 'stream-chat';

import { useChatContext } from '../../../contexts/chatContext/ChatContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import { useStableCallback } from '../../../hooks/useStableCallback';
import { getNotificationTargetTag } from '../../Notifications/notificationTarget';
import { useResolvedNotificationTarget } from '../../Notifications/NotificationTargetContext';
import { loadNextPageNow } from '../utils/runSearchSourceQuery';

const nextPageErrorSelector = ({
  isLoading,
  isQueryScheduled,
  items,
  lastQueryError,
}: SearchSourceState) => ({
  error: items?.length && !isLoading && !isQueryScheduled ? lastQueryError : undefined,
});

/**
 * Loads more results of a source and shows a snackbar with "Try again" when a next page fails.
 * Nothing loads while the snackbar shows, so a list that is too short to scroll does not retry in a
 * loop.
 *
 * @param params.isNearEnd Whether the end of the list is on screen.
 * @param params.source The search source.
 * @returns The function to call when the end of the list is reached.
 */
export const useLoadMoreSearchResults = ({
  isNearEnd,
  source,
}: {
  isNearEnd: () => boolean;
  source: SearchSource;
}) => {
  const { client } = useChatContext();
  const { t } = useTranslationContext();
  const hostId = useResolvedNotificationTarget({ panel: 'search' })?.hostId;
  const searchTag = getNotificationTargetTag('search', hostId);
  const { error } = useStateStore(source.state, nextPageErrorSelector);
  const notificationIdRef = useRef<string>(undefined);
  const reportedErrorRef = useRef(error);

  const removeNotification = useStableCallback(() => {
    const id = notificationIdRef.current;
    notificationIdRef.current = undefined;
    if (id) client.notifications.remove(id);
  });

  const loadNextPage = useStableCallback(() => {
    void loadNextPageNow(source).catch(() => undefined);
  });

  useEffect(() => {
    if (error === reportedErrorRef.current) return;
    reportedErrorRef.current = error;
    removeNotification();
    if (!error) return;

    source.cancelScheduledQuery();
    const isRetryable = source.hasNext && (source.isRetryableError?.(error) ?? true);
    notificationIdRef.current = client.notifications.add({
      message: t('search.loadMoreFailed.text', 'Error loading more'),
      options: {
        actions: isRetryable
          ? [
              {
                handler: () => {
                  removeNotification();
                  loadNextPage();
                },
                label: t('common.tryAgain.label', 'Try again'),
              },
            ]
          : undefined,
        duration: 0,
        originalError: error,
        severity: 'error',
        tags: [searchTag],
      },
      origin: { emitter: 'useLoadMoreSearchResults' },
    });
  }, [client, error, loadNextPage, removeNotification, searchTag, source, t]);

  useEffect(() => removeNotification, [removeNotification]);

  // A closed snackbar ends the pause. The list only reports its end on a scroll, so a short list
  // loads from here. Another search snackbar in its place is not a close.
  useEffect(
    () =>
      client.notifications.store.subscribe(({ notifications }) => {
        const id = notificationIdRef.current;
        if (!id || notifications.some((notification) => notification.id === id)) return;
        notificationIdRef.current = undefined;
        if (notifications.some(({ tags }) => tags?.includes(searchTag))) return;
        if (isNearEnd()) loadNextPage();
      }),
    [client, isNearEnd, loadNextPage, searchTag],
  );

  return useStableCallback(() => {
    if (notificationIdRef.current) return;
    // Kept results of the previous text: the first page of the new one is still loading, and
    // `isLoading` does not say so.
    if (!source.offset && !source.next) return;
    void source.search();
  });
};
