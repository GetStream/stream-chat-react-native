import React, { useMemo } from 'react';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { Channel, ChannelLifecycleState, UserResponse } from 'stream-chat';

import { useChatContext } from '../../../contexts/chatContext/ChatContext';
import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { ChannelPreview } from '../../ChannelPreview/ChannelPreview';
import type { SearchedMessage } from '../types';
import { getResponseFromChannel } from '../utils/channelResponse';

const pendingDisposalSelector = ({ pendingDisposal }: ChannelLifecycleState) => ({
  pendingDisposal,
});

export type ChannelSearchResultItemProps = {
  item: Channel;
};

/** A found channel, drawn as the row of the channel list. */
export const ChannelSearchResultItem = React.memo(({ item }: ChannelSearchResultItemProps) => (
  <ChannelPreview channel={item} />
));

ChannelSearchResultItem.displayName = 'ChannelSearchResultItem';

export type MessageSearchResultItemProps = {
  item: SearchedMessage;
};

/** A found message. Draws nothing once its channel was deleted or left. */
export const MessageSearchResultItem = React.memo(({ item }: MessageSearchResultItemProps) => {
  const { client } = useChatContext();
  const { SearchSectionMessageItem } = useComponentsContext();
  const cid = item.cid ?? item.channel?.cid;
  const channel = cid ? client.channelManager.get(cid) : undefined;
  const { pendingDisposal } = useStateStore(channel?.state, pendingDisposalSelector) ?? {
    pendingDisposal: true,
  };
  const message = useMemo(
    () => (channel ? { ...item, channel: getResponseFromChannel(channel) } : undefined),
    [channel, item],
  );

  if (!message || pendingDisposal) return null;
  return <SearchSectionMessageItem item={message} matchesWordStart />;
});

MessageSearchResultItem.displayName = 'MessageSearchResultItem';

export type UserSearchResultItemProps = {
  item: UserResponse;
};

/** A found user. */
export const UserSearchResultItem = React.memo(({ item }: UserSearchResultItemProps) => {
  const { SearchSectionUserItem } = useComponentsContext();
  return <SearchSectionUserItem item={item} />;
});

UserSearchResultItem.displayName = 'UserSearchResultItem';
