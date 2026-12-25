import type { PropsWithChildren } from 'react';
import { useCallback } from 'react';

import type { NavigationProp } from '@react-navigation/native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import type { SearchSource } from 'stream-chat';
import { ChatSearch } from 'stream-chat-react-native';

import { ChatScreenHeader } from './ChatScreenHeader';

import { useSearchResultNavigation } from '../hooks/useSearchResultNavigation';
import type { StackNavigatorParamList } from '../types';

/** The search of the SDK above the channel list. "See all" of a section opens its own screen. */
export const ChannelListSearch = ({ children }: PropsWithChildren) => {
  const navigation = useNavigation<NavigationProp<StackNavigatorParamList>>();
  const isFocused = useIsFocused();
  const { onChannelSelect, onStartChat, onThreadSelect } = useSearchResultNavigation();
  const onSeeAllPress = useCallback(
    (source: SearchSource) =>
      navigation.navigate('SearchSectionScreen', { sourceType: source.type }),
    [navigation],
  );

  return (
    <>
      <ChatScreenHeader />
      <ChatSearch
        handleHardwareBackPress={isFocused}
        onChannelSelect={onChannelSelect}
        onSeeAllPress={onSeeAllPress}
        onStartChat={onStartChat}
        onThreadSelect={onThreadSelect}
      >
        {children}
      </ChatSearch>
    </>
  );
};
