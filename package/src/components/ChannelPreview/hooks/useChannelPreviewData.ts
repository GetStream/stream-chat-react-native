import { useCallback, useEffect } from 'react';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type {
  Channel,
  LocalMessage,
  MembershipState,
  MessagePaginatorAggregateState,
  MessageResponse,
  MuteStatusState,
  ReadState,
  StreamChat,
} from 'stream-chat';

export type LastMessageType = LocalMessage | MessageResponse;

// The latest message comes from the paginator's `aggregateState`, which stays current when a new
// message lands in the head interval while an older window is active.
const lastMessageSelector = (state: MessagePaginatorAggregateState) => ({
  lastMessage: state.latestMessage ?? undefined,
});

export const useChannelPreviewData = (channel: Channel, client: StreamChat) => {
  const userId = client.userId;
  const { lastMessage } =
    useStateStore(channel.messagePaginator.aggregateState, lastMessageSelector) ?? {};

  // One `channel.state` subscription per row covers mute status, membership (pin) and own unread,
  // rather than one subscription per concern.
  const previewStateSelector = useCallback(
    (state: MembershipState & MuteStatusState & ReadState) => ({
      muteStatus: state.muteStatus,
      pinned: state.membership?.pinned_at != null,
      softUnread: userId ? (state.read[userId]?.soft_unread ?? false) : false,
      unread: userId ? (state.read[userId]?.unread_messages ?? 0) : 0,
    }),
    [userId],
  );
  const {
    muteStatus,
    pinned = false,
    softUnread: reactiveSoftUnread,
    unread: reactiveUnread,
  } = useStateStore(channel.state, previewStateSelector) ?? {};

  const muted = muteStatus?.muted ?? false;
  // Muted channels show no unread count, and no dot for a channel marked unread without a message.
  const unread = muted ? 0 : (reactiveUnread ?? 0);
  const softUnread = !muted && (reactiveSoftUnread ?? false);

  useEffect(() => {
    const unsubscribe = channel.messageComposer.registerDraftEventSubscriptions();
    return () => unsubscribe();
  }, [channel.messageComposer]);

  return { lastMessage, muted, pinned, softUnread, unread };
};
