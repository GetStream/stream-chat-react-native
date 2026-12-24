import { useMemo } from 'react';

import type { ChannelResponse, ScheduledMessageChannelResponse, UserResponse } from 'stream-chat';

import { useChatContext } from '../../../contexts/chatContext/ChatContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import { useChannelPreviewDisplayName } from '../../ChannelPreview/hooks/useChannelPreviewDisplayName';
import { getDirectChatUser, getResponseMemberCount } from '../utils/channelResponse';

export type SearchResultChannelInfo = {
  /** The other user of a direct chat, `undefined` for a group. */
  directChatUser: UserResponse | undefined;
  memberCount: number;
  /** The channel's name, else the names of its other members, as the channel list names it. */
  name: string;
};

/**
 * Describes the channel of a search result from the data the search returned.
 *
 * @param channel The channel data of the result.
 * @returns The name, the member count and the other user of a direct chat.
 */
export const useSearchResultChannelInfo = (channel?: ChannelResponse): SearchResultChannelInfo => {
  const { client } = useChatContext();
  const { t } = useTranslationContext();
  const summary = useMemo<ScheduledMessageChannelResponse | undefined>(
    () =>
      channel
        ? {
            cid: channel.cid,
            id: channel.id,
            member_count: getResponseMemberCount(channel),
            members: channel.members ?? [],
            name: channel.custom?.name,
            type: channel.type,
          }
        : undefined,
    [channel],
  );
  const displayName = useChannelPreviewDisplayName(undefined, summary);

  return {
    directChatUser: channel ? getDirectChatUser(channel, client.userId) : undefined,
    memberCount: summary?.member_count ?? 0,
    name: displayName.trim() || t('common.unnamedChannel.text', 'Unnamed channel'),
  };
};
