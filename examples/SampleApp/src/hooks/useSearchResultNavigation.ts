import { useCallback } from 'react';

import type { NavigationProp } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import type { Channel, Thread, UserResponse } from 'stream-chat';

import { useStreamChatContext } from '../context/StreamChatContext';
import type { StackNavigatorParamList } from '../types';

/** Opens the screen of a search result, from the search and from its "See all" screen. */
export const useSearchResultNavigation = () => {
  const { setChannel, setThread } = useStreamChatContext();
  const navigation = useNavigation<NavigationProp<StackNavigatorParamList>>();

  const onChannelSelect = useCallback(
    (channel: Channel) => {
      setChannel(channel);
      navigation.navigate('ChannelScreen', { channel });
    },
    [navigation, setChannel],
  );
  const onStartChat = useCallback(
    (user: UserResponse) => navigation.navigate('NewDirectMessagingScreen', { initialUser: user }),
    [navigation],
  );
  const onThreadSelect = useCallback(
    (thread: Thread) => {
      setChannel(thread.channel);
      setThread(thread);
      navigation.navigate('ThreadScreen', { channel: thread.channel, thread });
    },
    [navigation, setChannel, setThread],
  );

  return { onChannelSelect, onStartChat, onThreadSelect };
};
