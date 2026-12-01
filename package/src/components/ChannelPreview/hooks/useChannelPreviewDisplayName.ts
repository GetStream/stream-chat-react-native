import { useMemo } from 'react';

import type { Channel, ChannelMemberResponse, ScheduledMessageChannelResponse } from 'stream-chat';

import { useChatContext } from '../../../contexts/chatContext/ChatContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import { useChannelName } from '../../../hooks/useChannelName';
import { useChannelSummaryMembers } from '../../ChannelList/hooks/useChannelMembersState';

const getMemberName = (member: ChannelMemberResponse) =>
  member.user?.name || member.user?.id || 'Unknown User';

const pickName = (member: ChannelMemberResponse) => ({
  id: member.user?.id,
  name: member.user?.name,
});

/**
 * The channel's name, or its other members' names without one. `channelSummary` stands in for the
 * channel's state while that is not loaded.
 */
export const useChannelPreviewDisplayName = (
  channel?: Channel,
  channelSummary?: ScheduledMessageChannelResponse,
) => {
  const { client } = useChatContext();
  const { t } = useTranslationContext();
  const currentUserId = client?.userId;
  const members = useChannelSummaryMembers({ channel, channelSummary, pick: pickName });
  const channelName = useChannelName(channel) ?? channelSummary?.name;

  const displayName = useMemo(() => {
    if (channelName) {
      return channelName;
    }
    // Without a channel name, the other members' names are used.
    const membersWithoutSelf = Object.values(members || {}).filter(
      (member) => member.user?.id !== currentUserId,
    );

    if (membersWithoutSelf.length === 1) {
      return getMemberName(membersWithoutSelf[0]);
    } else {
      const names = membersWithoutSelf
        .map((member) => getMemberName(member))
        .map((name) => name.split(' ')[0]);
      const sortedMembers = names.sort((a, b) => a.localeCompare(b));
      // The first two names, followed by a count of the others when more remain.
      const firstTwoMembers = sortedMembers.slice(0, 2);
      const remainingMembers = sortedMembers.slice(2);
      return `${firstTwoMembers.join(', ').concat(' ')}${remainingMembers.length > 0 ? t('channelPreview.displayName.others.label', 'and {{ count }} others', { count: remainingMembers.length }) : ''}`;
    }
  }, [channelName, currentUserId, members, t]);

  return displayName;
};
