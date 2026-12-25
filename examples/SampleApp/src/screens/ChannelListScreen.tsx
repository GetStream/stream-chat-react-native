import type { RefObject } from 'react';
import type React from 'react';
import { useCallback, useMemo, useRef } from 'react';
import type { FlatList, FlatListProps } from 'react-native';
import { Keyboard, StyleSheet } from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import type { NavigationProp } from '@react-navigation/native';
import { useNavigation, useScrollToTop } from '@react-navigation/native';
import type { Channel } from 'stream-chat';
import type { ChannelActionItem, GetChannelActionItems } from 'stream-chat-react-native';
import {
  buildMarkUnreadChannelActionItem,
  ChannelList,
  useStableCallback,
  useTheme,
} from 'stream-chat-react-native';

import { ChannelListSearch } from '../components/ChannelListSearch';
import { useAppContext } from '../context/AppContext';
import { useStreamChatContext } from '../context/StreamChatContext';

import { ChannelInfo } from '../icons/ChannelInfo.tsx';
import { useLegacyColors } from '../theme/useLegacyColors';
import type { StackNavigatorParamList } from '../types';

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
});

export const ChannelListScreen: React.FC = () => {
  const { channelListPaginator, chatClient } = useAppContext();
  const navigation = useNavigation<NavigationProp<StackNavigatorParamList>>();
  useTheme();
  const { white_snow } = useLegacyColors();
  const { setChannel } = useStreamChatContext();

  const scrollRef = useRef<FlatList<Channel> | null>(null);

  useScrollToTop(scrollRef as RefObject<FlatList<Channel>>);

  const additionalFlatListProps = useMemo<Partial<FlatListProps<Channel>>>(
    () => ({
      getItemLayout: (_: unknown, index: number) => ({
        index,
        length: 80,
        offset: 80 * index,
      }),
      onScrollBeginDrag: Keyboard.dismiss,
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
    <SafeAreaView edges={['left', 'right']} style={[styles.flex, { backgroundColor: white_snow }]}>
      <ChannelListSearch>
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
      </ChannelListSearch>
    </SafeAreaView>
  );
};
