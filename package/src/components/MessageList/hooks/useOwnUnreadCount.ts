import { useMemo } from 'react';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { Channel, ReadState } from 'stream-chat';

import { useChatContext } from '../../../contexts/chatContext/ChatContext';

/**
 * The current user's unread message count in `channel`, kept current as reads arrive. `undefined`
 * when no channel is given, which also leaves the channel's state unsubscribed.
 *
 * @param channel The channel to count unread messages in.
 * @returns The unread count, or `undefined` without a channel.
 */
export const useOwnUnreadCount = (channel: Channel | undefined) => {
  const { client } = useChatContext();
  const userId = client?.userId;
  const selector = useMemo(
    () => (state: ReadState) => ({
      unreadCount: userId ? (state.read[userId]?.unread_messages ?? 0) : 0,
    }),
    [userId],
  );
  return useStateStore(channel?.state, selector)?.unreadCount;
};
