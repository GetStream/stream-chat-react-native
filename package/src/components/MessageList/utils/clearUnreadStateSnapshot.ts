import type { Channel } from 'stream-chat';

import { nowNs } from 'stream-chat';

/**
 * Moves the paginator's unread snapshot to the latest message, which clears the "N new messages"
 * banner and the unread separator. A read changes no snapshot by itself: the client bumps
 * `unreadCount` on every `message.new` but never clears it on `message.read`.
 *
 * @param channel The channel whose snapshot is cleared.
 */
export const clearUnreadStateSnapshot = (channel: Channel) => {
  const { latestMessage, latestMessageAt, unreadStateSnapshot } = channel.messagePaginator;
  const previous = unreadStateSnapshot.getLatestValue();
  unreadStateSnapshot.next({
    firstUnreadMessageId: null,
    lastReadAt: latestMessageAt ?? nowNs(),
    lastReadMessageId: latestMessage?.id ?? previous.lastReadMessageId,
    unreadCount: 0,
  });
};
