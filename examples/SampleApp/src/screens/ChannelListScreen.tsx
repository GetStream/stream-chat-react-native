import type { RefObject } from 'react';
import type React from 'react';
import { useCallback, useMemo, useRef, useState } from 'react';
import type { FlatList, FlatListProps } from 'react-native';
import { I18nManager, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import type { NavigationProp } from '@react-navigation/native';
import { useNavigation, useScrollToTop } from '@react-navigation/native';
import type { Channel, MessageResponse } from 'stream-chat';
import type {
  ChannelActionItem,
  GetChannelActionItems,
  TextInputRef,
} from 'stream-chat-react-native';
import {
  buildMarkUnreadChannelActionItem,
  ChannelList,
  useStableCallback,
  useTheme,
} from 'stream-chat-react-native';

import { ChatScreenHeader } from '../components/ChatScreenHeader';
import { MessageSearchList } from '../components/MessageSearch/MessageSearchList';
import { useAppContext } from '../context/AppContext';
import { useStreamChatContext } from '../context/StreamChatContext';
import { usePaginatedSearchedMessages } from '../hooks/usePaginatedSearchedMessages';

import { ChannelInfo } from '../icons/ChannelInfo.tsx';
import { CircleClose } from '../icons/CircleClose.tsx';
import { Search } from '../icons/Search';
import { useLegacyColors } from '../theme/useLegacyColors';
import type { StackNavigatorParamList } from '../types';

const styles = StyleSheet.create({
  channelListContainer: {
    height: '100%',
    position: 'absolute',
    width: '100%',
  },
  emptyIndicatorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
  },
  emptyIndicatorText: { paddingTop: 28 },
  flex: {
    flex: 1,
  },
  searchContainer: {
    alignItems: 'center',
    borderRadius: 30,
    borderWidth: 1,
    flexDirection: 'row',
    margin: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    includeFontPadding: false, // for android vertical text centering
    padding: 0, // removal of default text input padding on android
    paddingHorizontal: 10,
    paddingTop: 0, // removal of iOS top padding for weird centering
    textAlignVertical: 'center', // for android vertical text centering
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
});

export const ChannelListScreen: React.FC = () => {
  const { channelListPaginator, chatClient } = useAppContext();
  const navigation = useNavigation<NavigationProp<StackNavigatorParamList>>();
  useTheme();
  const { black, grey, grey_gainsboro, grey_whisper, white, white_snow } = useLegacyColors();
  const { setChannel } = useStreamChatContext();

  const searchInputRef = useRef<TextInputRef | null>(null);
  const scrollRef = useRef<FlatList<Channel> | null>(null);

  const [searchInputText, setSearchInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const { loading, loadMore, messages, refreshing, refreshList, reset } =
    usePaginatedSearchedMessages(searchQuery);

  useScrollToTop(scrollRef as RefObject<FlatList<Channel>>);

  // eslint-disable-next-line react/no-unstable-nested-components
  const EmptySearchIndicator = () => (
    <View style={styles.emptyIndicatorContainer}>
      <Search height={112} pathFill={grey_gainsboro} width={112} />
      <Text style={[styles.emptyIndicatorText, { color: grey }]}>
        {`No results for "${searchQuery}"`}
      </Text>
    </View>
  );

  const additionalFlatListProps = useMemo<Partial<FlatListProps<Channel>>>(
    () => ({
      getItemLayout: (_: unknown, index: number) => ({
        index,
        length: 80,
        offset: 80 * index,
      }),
      keyboardDismissMode: 'on-drag',
    }),
    [],
  );

  const onSelect = useCallback(
    (channel: Channel) => {
      setChannel(channel);
      navigation.navigate('ChannelScreen', {
        channel,
      });
    },
    [navigation, setChannel],
  );

  const setScrollRef = useCallback(
    () => (ref: FlatList<Channel> | null) => {
      scrollRef.current = ref;
    },
    [],
  );

  const getChannelActionItems = useStableCallback(
    ({ context, defaultItems }: Parameters<GetChannelActionItems>[0]) => {
      const { channel } = context;
      const viewInfo = () => {
        if (!channel) {
          return;
        }
        if (navigation) {
          navigation.navigate('ChannelDetailsScreen', {
            channel,
          });
        }
      };

      const viewInfoItem: ChannelActionItem = {
        action: viewInfo,
        Icon: ChannelInfo,
        id: 'info',
        label: 'View Info',
        placement: 'sheet',
        type: 'standard',
      };
      const markUnreadItem = buildMarkUnreadChannelActionItem(context);
      if (!markUnreadItem) {
        return [viewInfoItem, ...defaultItems];
      }
      // Right after Pin Chat, as in the design, or first among the defaults without a pin item.
      const pinIndex = defaultItems.findIndex((item) => item.id === 'pin');
      return [
        viewInfoItem,
        ...defaultItems.slice(0, pinIndex + 1),
        markUnreadItem,
        ...defaultItems.slice(pinIndex + 1),
      ];
    },
  );

  if (!chatClient) {
    return null;
  }

  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={[
        styles.flex,
        {
          backgroundColor: white_snow,
        },
      ]}
    >
      <ChatScreenHeader />

      <View style={styles.flex}>
        <View
          style={[
            styles.searchContainer,
            {
              backgroundColor: white,
              borderColor: grey_whisper,
              marginHorizontal: 8,
            },
          ]}
        >
          <Search pathFill={black} />
          <TextInput
            onChangeText={(text) => {
              setSearchInputText(text);
              if (!text) {
                reset();
                setSearchQuery('');
              }
            }}
            onSubmitEditing={({ nativeEvent: { text } }) => {
              setSearchQuery(text);
            }}
            placeholder='Search'
            placeholderTextColor={grey}
            ref={searchInputRef}
            returnKeyType='search'
            style={[styles.searchInput, { color: black }]}
            value={searchInputText}
          />
          {!!searchInputText && (
            <TouchableOpacity
              onPress={() => {
                setSearchInputText('');
                setSearchQuery('');
                if (searchInputRef.current) {
                  searchInputRef.current.blur();
                }
                reset();
              }}
            >
              <CircleClose pathFill={grey} />
            </TouchableOpacity>
          )}
        </View>
        {(!!searchQuery || (messages && messages.length > 0)) && (
          <MessageSearchList
            EmptySearchIndicator={EmptySearchIndicator}
            loading={loading}
            loadMore={loadMore}
            messages={messages}
            // The search list and the channel list never mount at the same time,
            // so this single ref holder is reused for both. It is declared as a
            // `FlatList<Channel>` ref for the `ChannelList`/`useScrollToTop` usage,
            // hence the cast for the message-typed search list here.
            ref={scrollRef as unknown as RefObject<FlatList<MessageResponse> | null>}
            refreshing={refreshing}
            refreshList={refreshList}
            showResultCount
          />
        )}
        <View style={{ flex: searchQuery ? 0 : 1 }}>
          <View style={[styles.channelListContainer, { opacity: searchQuery ? 0 : 1 }]}>
            {channelListPaginator ? (
              <ChannelList
                additionalFlatListProps={additionalFlatListProps}
                maxUnreadCount={99}
                onSelect={onSelect}
                paginator={channelListPaginator}
                setFlatListRef={setScrollRef}
                getChannelActionItems={getChannelActionItems}
              />
            ) : null}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};
