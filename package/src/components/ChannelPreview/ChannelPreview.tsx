import type { Channel } from 'stream-chat';

import { ChannelSwipableWrapper } from './ChannelSwipableWrapper';
import { useChannelPreviewData } from './hooks/useChannelPreviewData';

import { useChannelsContext } from '../../contexts/channelsContext/ChannelsContext';
import type { ChatContextValue } from '../../contexts/chatContext/ChatContext';
import { useChatContext } from '../../contexts/chatContext/ChatContext';
import { useComponentsContext } from '../../contexts/componentsContext/ComponentsContext';
import { useTranslatedMessage } from '../../hooks/useTranslatedMessage';

export type ChannelPreviewProps = Partial<Pick<ChatContextValue, 'client'>> & {
  /** The channel to preview. */
  channel: Channel;
};

export const ChannelPreview = (props: ChannelPreviewProps) => {
  const { channel, client: propClient } = props;

  const { client: contextClient } = useChatContext();
  const { getChannelActionItems, swipeActionsEnabled } = useChannelsContext();
  const { ChannelPreview } = useComponentsContext();

  const client = propClient || contextClient;

  const { muted, pinned, softUnread, unread, lastMessage } = useChannelPreviewData(channel, client);

  const translatedLastMessage = useTranslatedMessage(lastMessage);

  const message = translatedLastMessage ? translatedLastMessage : lastMessage;

  if (!swipeActionsEnabled) {
    return (
      <ChannelPreview
        channel={channel}
        muted={muted}
        pinned={pinned}
        softUnread={softUnread}
        unread={unread}
        lastMessage={message}
      />
    );
  }

  return (
    <ChannelSwipableWrapper channel={channel} getChannelActionItems={getChannelActionItems}>
      <ChannelPreview
        channel={channel}
        muted={muted}
        pinned={pinned}
        softUnread={softUnread}
        unread={unread}
        lastMessage={message}
      />
    </ChannelSwipableWrapper>
  );
};
