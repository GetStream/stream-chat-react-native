import type { Channel } from 'stream-chat';

import { useChatContext } from '../../../contexts/chatContext/ChatContext';
import { useStableCallback } from '../../../hooks';
import type { MarkReadFunctionOptions } from '../../Channel/Channel';
import { clearUnreadStateSnapshot } from '../utils/clearUnreadStateSnapshot';

/**
 * Returns a stable `markRead` callback for the channel.
 *
 * The callback reports the read through `client.messageDeliveryReporter.throttledMarkRead`, then
 * resets the paginator's unread snapshot unless `updateChannelUnreadState` is `false`. It does
 * nothing when the channel is missing or pending disposal. While `channel.markReadEnabled`
 * is false it only calls `channel.markReadLocally()`, and only if `localUnreadCountEnabled` is set.
 *
 * @param channel The channel to mark as read.
 * @returns The `markRead` callback. `options.updateChannelUnreadState` defaults to true.
 */
export const useMarkRead = (channel: Channel) => {
  const { client } = useChatContext();

  const markRead = useStableCallback((options?: MarkReadFunctionOptions) => {
    if (!channel || channel?.pendingDisposal) {
      return;
    }

    // The server doesn't track reads for this user here (livestream, anonymous user or non-member),
    // so only reset the local unread count, if that's enabled.
    if (!channel.markReadEnabled) {
      if (channel.config.readEvents.localUnreadCountEnabled) {
        channel.markReadLocally();
      }
      return;
    }

    // The reporter throttles and coordinates `/read` calls and honors a custom `markReadRequest`
    // handler registered through `client.config.set({ channel: { requestHandlers } })`.
    client.messageDeliveryReporter.throttledMarkRead(channel);

    // `throttledMarkRead` returns no response, so the boundary advances to the latest message.
    //
    // The mark-read-on-mount call passes `updateChannelUnreadState: false`, so a channel opened
    // with unreads keeps its unread separator until the user catches up.
    const { updateChannelUnreadState = true } = options ?? {};
    if (updateChannelUnreadState) {
      clearUnreadStateSnapshot(channel);
    }
  });

  return markRead;
};
