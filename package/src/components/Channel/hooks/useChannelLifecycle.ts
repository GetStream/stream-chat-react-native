import { useEffect } from 'react';

import { ChannelWatchStatus } from 'stream-chat';
import type { Channel, MessagePaginator, MessagePaginatorState, StreamChat } from 'stream-chat';

import type { TranslationContextValue } from '../../../contexts/translationContext/TranslationContext';
import { useStableCallback } from '../../../hooks';
import { useMarkRead } from '../../MessageList/hooks/useMarkRead';
import { DEFAULT_HIGHLIGHT_DURATION } from '../../MessageList/hooks/useMessageListFocus';
import { useNotificationApi } from '../../Notifications';

const DEFAULT_MESSAGE_LIST_PAGE_SIZE = 25;

const isLoadingSelector = ({ isLoading }: MessagePaginatorState) => ({ isLoading });

/** A jump shows its message right after its query ended, so this resolves one task later. */
const waitForRunningQuery = (paginator: MessagePaginator) =>
  new Promise<void>((resolve) => {
    const unsubscribe = paginator.state.subscribeWithSelector(
      isLoadingSelector,
      ({ isLoading }) => {
        if (isLoading) return;
        setTimeout(() => {
          unsubscribe();
          resolve();
        }, 0);
      },
    );
  });

/**
 * Whether a message page size is registered through `client.config`, under
 * `channel.messagePaginator` or `messagePaginator`. The default page size is applied only when none
 * is, as the `pageSize` setter outranks every registered config.
 */
const hasRegisteredMessagePageSize = (client: StreamChat) =>
  client.config.getConfig('channel')?.messagePaginator?.pageSize !== undefined ||
  client.config.getConfig('messagePaginator')?.pageSize !== undefined;

export type UseChannelLifecycleParams = Pick<TranslationContextValue, 't'> & {
  channel: Channel;
  client: StreamChat;
  initialScrollToFirstUnreadMessage: boolean;
  initializeOnMount: boolean;
  markReadOnMount: boolean;
};

/**
 * Everything `<Channel>` does to its channel while mounted: the first load (watch, first page,
 * unread snapshot, jump to the first unread, mark read), activation, and mark read after a
 * reconnect.
 *
 * @param params.channel The channel to manage.
 * @param params.client The chat client.
 * @param params.initialScrollToFirstUnreadMessage Jumps to the first unread message on open.
 * @param params.initializeOnMount Watches the channel on mount when it needs it, and loads its first
 * page when it has none. When false, nothing here queries the channel.
 * @param params.markReadOnMount Marks the channel as read on mount.
 * @param params.t The translation function.
 * @returns `hasPendingInitialTargetLoad`, which tells the list whether a jump to a message is
 * pending so its initial anchor does not override it.
 */
export const useChannelLifecycle = ({
  channel,
  client,
  initialScrollToFirstUnreadMessage,
  initializeOnMount,
  markReadOnMount,
  t,
}: UseChannelLifecycleParams) => {
  const { addNotification } = useNotificationApi();

  const notifyJumpToFirstUnreadError = useStableCallback((error: unknown) => {
    addNotification({
      message: t(
        'channel.jumpToFirstUnreadFailed.error',
        'Failed to jump to the first unread message',
      ),
      options: {
        ...(error instanceof Error ? { originalError: error } : {}),
        severity: 'error',
        type: 'channel:jumpToFirstUnread:failed',
      },
      origin: { context: { feature: 'jumpToFirstUnread' }, emitter: 'Channel' },
    });
  });

  // Whether something already jumped the list to a message, such as `jumpToMessage()` called
  // before or while mounting. That leaves a focus signal on the paginator, which suppresses the
  // jump to the first unread. Read on demand since only effects ask.
  const hasFocusTarget = useStableCallback(
    () => !!channel.messagePaginator.messageFocusSignal.getLatestValue().signal,
  );

  const shouldLoadInitialChannelAtFirstUnreadMessage = useStableCallback((unreadCount?: number) => {
    if (hasFocusTarget() || !initialScrollToFirstUnreadMessage || !client.user) {
      return false;
    }

    return (unreadCount ?? channel.countUnread()) > 0;
  });

  const hasPendingInitialTargetLoad = useStableCallback(() => {
    return hasFocusTarget() || shouldLoadInitialChannelAtFirstUnreadMessage();
  });

  // The message lists own their own throttled `markRead`, so the lifecycle needs its own.
  const markRead = useMarkRead(channel);

  useEffect(() => {
    let hasLeft = false;
    const initChannel = async () => {
      if (!channel) {
        return;
      }
      const unreadCountBeforeLoad = channel.countUnread();
      const hadMessagesBeforeLoad = !!channel.messagePaginator.items?.length;

      // A jump started before the channel opened, such as from a search result, loads it too. Loading
      // it here at the same time would ask twice, and the later answer could undo the mark read.
      if (channel.messagePaginator.isLoading) {
        await waitForRunningQuery(channel.messagePaginator);
      }
      const hadFocusTargetBeforeLoad = hasFocusTarget();

      // A channel built from members has no ID yet, and querying it would create it on the server. It
      // is the app's responsibility to create it before trying to interact.
      if (channel.isProvisional) {
        return;
      }

      // Keep the message-list page light; a page size registered through `client.config` wins.
      if (!hasRegisteredMessagePageSize(client)) {
        channel.messagePaginator.pageSize = DEFAULT_MESSAGE_LIST_PAGE_SIZE;
      }

      if (initializeOnMount) {
        if (
          !channel.initialized ||
          !channel.messagePaginator.isActiveIntervalAtHead ||
          channel.watchStatus === ChannelWatchStatus.NotWatching
        ) {
          try {
            await channel?.watch();
          } catch (err) {
            console.warn('Channel watch request failed with error:', err);
            channel.offlineMode = true;
          }
        }

        const { items } = channel.messagePaginator.state.getLatestValue();
        if (!items) {
          // Cold open (push or deep link): seed the paginator.
          await channel.messagePaginator.reload();
        } else if (!items.length) {
          // Refresh an empty page without clearing it, as that would flash the loading state.
          await channel.messagePaginator.toTail({
            keepPreviousItems: true,
            reset: 'yes',
            silent: true,
          });
        }
      }

      // The user left before any message was shown, or before the newest ones arrived, so the channel
      // stays unread.
      if (hasLeft && (!hadMessagesBeforeLoad || channel.countUnread() > unreadCountBeforeLoad)) {
        return;
      }

      // A channel that was not loaded has its unread count only now. The count from before wins, as
      // the list may have marked the channel read meanwhile.
      const unreadCount = unreadCountBeforeLoad || channel.countUnread();
      const shouldLoadAtFirstUnread =
        !hadFocusTargetBeforeLoad && shouldLoadInitialChannelAtFirstUnreadMessage(unreadCount);

      // A reopened channel keeps its paginator and its first-open unread snapshot, so reseed it
      // from the current read state.
      channel.messagePaginator.seedUnreadSnapshot();

      if (shouldLoadAtFirstUnread) {
        try {
          await channel.messagePaginator.jumpToTheFirstUnreadMessage({
            focusSignalTtlMs: DEFAULT_HIGHLIGHT_DURATION,
          });
        } catch (error) {
          notifyJumpToFirstUnreadError(error);
        }
      }

      if ((unreadCount > 0 || channel.state.softUnread) && markReadOnMount) {
        // Keeps the unread banner stable.
        await markRead({ updateChannelUnreadState: false });
      }
    };

    initChannel();

    return () => {
      hasLeft = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channel]);

  useEffect(() => channel?.activate(), [channel]);

  useEffect(() => {
    // Waits for `connection.recovered`, which fires after the reloads land, so `hasMoreHead`
    // reflects the refreshed window. Marks read only when that window is at the newest message,
    // leaving the read state alone when the user has paginated up into older history. With
    // recovery disabled the event fires on every reconnect without a reload, so the messages sent
    // during the drop were never shown and are not marked read. A manual `recover()` dispatches the
    // same event, so it does not mark read either.
    const { unsubscribe } = client.on('connection.recovered', () => {
      if (!client.connectionRecovery.config.enabled || channel.messagePaginator.hasMoreHead) {
        return;
      }
      markRead();
    });

    return unsubscribe;
  }, [channel, client, markRead]);

  return { hasPendingInitialTargetLoad };
};
