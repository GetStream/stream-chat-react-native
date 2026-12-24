import { Keyboard } from 'react-native';

import type { Channel, StreamChat, UserResponse } from 'stream-chat';

import { cancelSearchResultOpen, useSearchResultOpenFeedback } from './useSearchResultOpenFeedback';

import { useChatContext } from '../../../contexts/chatContext/ChatContext';
import { useSearchContext } from '../../../contexts/searchContext/SearchContext';
import { useStableCallback } from '../../../hooks/useStableCallback';

/** A hidden chat is left out, as the server leaves it out. */
const isLoadedDirectChannel = (channel: Channel, userIds: string[]) => {
  const { members } = channel.state;
  return (
    !!channel.id?.startsWith('!members-') &&
    (channel.initialized || channel.offlineMode) &&
    !channel.pendingDisposal &&
    !channel.data?.hidden &&
    channel.data?.member_count === userIds.length &&
    userIds.every((userId) => !!members[userId])
  );
};

const findDirectChannel = async (client: StreamChat, userId: string) => {
  const members = client.userId ? [client.userId, userId] : [userId];
  const loadedChannel = client.channelManager
    .values()
    .find((channel) => isLoadedDirectChannel(channel, members));
  if (loadedChannel) return loadedChannel;

  const [channel] = await client.queryChannelsAndHydrate({
    filter_conditions: { distinct: { $eq: true }, members: { $eq: members } },
    limit: 1,
    sort: [{ direction: -1, field: 'last_updated' }],
  });
  return channel;
};

/**
 * Returns a function that opens a user search result with `onUserSelect`. Without it, the direct
 * chat with the user is opened with `onChannelSelect`, or `onStartChat` is called when there is none.
 * The chat is requested only when it is not loaded yet, and never created. The own user opens
 * nothing, unless `onUserSelect` handles it.
 *
 * @param emitter Names the caller in the notifications.
 * @returns The function. It takes the user.
 */
export const useOpenUserSearchResult = (emitter = 'useOpenUserSearchResult') => {
  const { client } = useChatContext();
  const { onChannelSelect, onStartChat, onUserSelect } = useSearchContext();
  const runOpen = useSearchResultOpenFeedback(emitter);

  return useStableCallback((user: UserResponse) => {
    if (!onUserSelect && user.id === client.userId) return;
    Keyboard.dismiss();
    if (onUserSelect) {
      cancelSearchResultOpen(client);
      onUserSelect(user);
      return;
    }
    void runOpen(async (isLatest) => {
      const channel = await findDirectChannel(client, user.id);
      if (!isLatest()) return;
      if (!channel) {
        onStartChat(user);
        return;
      }
      client.channelManager.ingestChannel(channel);
      onChannelSelect(channel);
    });
  });
};
