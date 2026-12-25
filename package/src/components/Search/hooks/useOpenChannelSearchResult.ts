import { Keyboard } from 'react-native';

import type { Channel } from 'stream-chat';

import { cancelSearchResultOpen } from './useSearchResultOpenFeedback';

import { useChatContext } from '../../../contexts/chatContext/ChatContext';
import { useSearchContext } from '../../../contexts/searchContext/SearchContext';
import { useStableCallback } from '../../../hooks/useStableCallback';
import { addToChannelLists } from '../utils/addToChannelLists';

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
    cancelSearchResultOpen(client);
    onChannelSelect(channel);
    addToChannelLists(client, channel);
  });
};
