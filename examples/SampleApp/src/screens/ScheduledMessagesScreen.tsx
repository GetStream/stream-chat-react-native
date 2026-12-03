import React from 'react';
import { StyleSheet, View } from 'react-native';

import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import type { RouteProp } from '@react-navigation/native';
import {
  Channel,
  ChannelScheduledMessages,
  type ChannelScheduledMessagesProps,
  useEditedScheduledMessage,
} from 'stream-chat-react-native';

import { ScreenHeader } from '../components/ScreenHeader';
import { useAppContext } from '../context/AppContext';
import type { StackNavigatorParamList } from '../types';

export type ScheduledMessagesScreenProps = {
  route: RouteProp<StackNavigatorParamList, 'ScheduledMessagesScreen'>;
};

/**
 * A channel's or a thread's scheduled messages. The `Channel` is set up like the channel screen's,
 * so editing uses the same composer, but it neither loads messages nor marks the channel read.
 */
export const ScheduledMessagesScreen: React.FC<ScheduledMessagesScreenProps> = ({
  route: {
    params: { channel, thread },
  },
}) => {
  const { messageInputFloating } = useAppContext();

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.flex}>
      <Channel
        audioRecordingEnabled={true}
        channel={channel}
        initializeOnMount={false}
        keyboardVerticalOffset={0}
        markReadOnMount={false}
        messageInputFloating={messageInputFloating}
      >
        <ScreenHeader titleText='Scheduled messages' />
        <ScheduledMessagesContent view={thread?.scheduledMessages} />
      </Channel>
    </SafeAreaView>
  );
};

/**
 * The edit composer keeps itself above the system navigation bar, so the list reserves that space
 * only while no edit is open.
 */
const ScheduledMessagesContent = ({ view }: Pick<ChannelScheduledMessagesProps, 'view'>) => {
  const { bottom } = useSafeAreaInsets();
  const { editedScheduledMessage } = useEditedScheduledMessage();

  return (
    <View style={[styles.flex, { paddingBottom: editedScheduledMessage ? 0 : bottom }]}>
      <ChannelScheduledMessages view={view} />
    </View>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
});
