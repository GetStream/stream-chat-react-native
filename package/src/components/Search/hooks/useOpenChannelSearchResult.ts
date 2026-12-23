import { Keyboard } from 'react-native';

import type { Channel, ChannelStateData, StreamChat } from 'stream-chat';

import { useChatContext } from '../../../contexts/chatContext/ChatContext';
import { useSearchContext } from '../../../contexts/searchContext/SearchContext';
import { useStableCallback } from '../../../hooks/useStableCallback';

const initializedSelector = ({ initialized }: ChannelStateData) => ({ initialized });

/** The lists match a channel by its data, so one that is not loaded yet is added once it is. */
const addToChannelLists = (client: StreamChat, channel: Channel) => {
  if (channel.initialized) {
    client.channelManager.ingestChannel(channel);
    return;
  }
  const unsubscribe = channel.state.subscribeWithSelector(
    initializedSelector,
    ({ initialized }) => {
      if (!initialized) return;
      unsubscribe();
      client.channelManager.ingestChannel(channel);
    },
  );
};

/**
 * Returns a function that opens a channel search result. The screen changes right away: `Channel`
 * loads the channel there, and shows that it loads or that it failed.
 *
 * @returns The function. It takes the channel.
 */
export const useOpenChannelSearchResult = () => {
  const { client } = useChatContext();
  const { onChannelSelect } = useSearchContext();

  return useStableCallback((channel: Channel) => {
    Keyboard.dismiss();
    onChannelSelect(channel);
    addToChannelLists(client, channel);
  });
};
