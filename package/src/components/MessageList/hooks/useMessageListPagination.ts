import { useDeferredValue, useMemo, useRef, useState } from 'react';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { MessagePaginator } from 'stream-chat';

import { useChannelContext } from '../../../contexts/channelContext/ChannelContext';
import { useThreadContext } from '../../../contexts/threadContext/ThreadContext';
import { useStableCallback } from '../../../hooks';

const loadingSelector = (state: { isLoading: boolean; items?: unknown[] }) => ({
  hasLoadedPage: !!state.items,
  hasMessages: (state.items?.length ?? 0) > 0,
  isLoading: state.isLoading,
});

/**
 * Paging for a message list over `paginator`, the channel's or the open thread's.
 *
 * `loadMore` fetches older messages and `loadMoreRecent` newer ones. A request is ignored while the
 * paginator is loading or has nothing more at that end, so the list can call these on every scroll
 * event that reaches an edge. A request first waits for one in flight in the other direction, so
 * the two never shift the scroll position under each other.
 *
 * @param paginator The channel's or the open thread's paginator.
 * @returns The loading flags and the `loadMore` and `loadMoreRecent` callbacks.
 */
export const useMessageListPagination = (paginator?: MessagePaginator) => {
  const { hasLoadedPage, hasMessages, isLoading } =
    useStateStore(paginator?.state, loadingSelector) ?? {};
  const { channel, initializeOnMount } = useChannelContext();
  const { thread } = useThreadContext();
  // we are only really interested in the first load, not any subsequent one
  const isOpenedOffline = useMemo(
    () =>
      paginator?.channel.getClient().networkConnection.state.getLatestValue().isOnline === false,
    [paginator],
  );
  // `Channel` loads the first page with `watch()`, which the paginator does not report as loading.
  // Offline that waits for the connection, so a saved page is shown as it is, also an empty one.
  const isChannelLoading =
    !!initializeOnMount &&
    !thread &&
    !channel.initialized &&
    !channel.isProvisional &&
    !(isOpenedOffline && hasLoadedPage);
  // A jump ends its query just before it shows its messages. Deferring the end of the loading keeps
  // the empty state from showing in between.
  const isFirstPageLoading = useDeferredValue(
    (isLoading === true || isChannelLoading) && !hasMessages,
  );
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadingMoreRecent, setLoadingMoreRecent] = useState(false);
  const olderRequestRef = useRef<Promise<void>>(undefined);
  const newerRequestRef = useRef<Promise<void>>(undefined);

  const loadMore = useStableCallback(() => {
    olderRequestRef.current ??= (async () => {
      await newerRequestRef.current;
      if (paginator?.hasMoreTail && !paginator.isLoading) {
        setLoadingMore(true);
        try {
          await paginator.toTail();
        } catch {
          // The paginator records the failure in `state.lastQueryError`.
        } finally {
          setLoadingMore(false);
        }
      }
      olderRequestRef.current = undefined;
    })();
    return olderRequestRef.current;
  });

  const loadMoreRecent = useStableCallback(() => {
    newerRequestRef.current ??= (async () => {
      await olderRequestRef.current;
      if (paginator?.hasMoreHead && !paginator.isLoading) {
        setLoadingMoreRecent(true);
        try {
          await paginator.toHead();
        } catch {
          // The paginator records the failure in `state.lastQueryError`.
        } finally {
          setLoadingMoreRecent(false);
        }
      }
      newerRequestRef.current = undefined;
    })();
    return newerRequestRef.current;
  });

  return {
    /** The first page is loading and there is nothing to show yet. */
    loading: isFirstPageLoading && !hasMessages,
    loadingMore,
    loadingMoreRecent,
    loadMore,
    loadMoreRecent,
  };
};
