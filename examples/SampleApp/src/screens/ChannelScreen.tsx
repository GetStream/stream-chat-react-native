import type React from 'react';
import { Profiler, useCallback, useEffect, useLayoutEffect, useState } from 'react';

import { Pressable, StyleSheet } from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import type { RouteProp } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { LocalMessage, StreamChat, Channel as StreamChatChannel, Thread } from 'stream-chat';
import type {
  AlsoSentToChannelHeaderPressPayload,
  MessageActionsParams,
} from 'stream-chat-react-native';
import {
  AITypingIndicatorView,
  Channel,
  ChannelAvatar,
  DEFAULT_HIGHLIGHT_DURATION,
  MessageComposer,
  MessageFlashList,
  MessageList,
  PortalWhileClosingView,
  useAttachmentPickerContext,
  useChannelPreviewDisplayName,
  useSettledWSConnectionHealth,
  useTheme,
  useTranslationContext,
} from 'stream-chat-react-native';

import { MessageInfoBottomSheet } from '../components/MessageInfoBottomSheet.tsx';
import { NetworkDownIndicator } from '../components/NetworkDownIndicator';
import { ScreenHeader } from '../components/ScreenHeader';
import {
  useWebSocketBenchmarkTelemetry,
  WebSocketEventPromptDialog,
} from '../components/WebSocketEventPromptDialog';
import { useAppContext } from '../context/AppContext';
import { useStreamChatContext } from '../context/StreamChatContext.tsx';
import { useChannelMembersStatus } from '../hooks/useChannelMembersStatus';
import { useLeaveGoneChannel } from '../hooks/useLeaveGoneChannel';
import type { StreamThemeWithColors } from '../theme/AppTheme';

import type { StackNavigatorParamList } from '../types';
import { channelMessageActions } from '../utils/messageActions.tsx';
import { useCreateDraftFocusEffect } from '../utils/useCreateDraftFocusEffect.tsx';
import { useScreenReaderComposerFocusEffect } from '../utils/useScreenReaderComposerFocusEffect.tsx';
// import { CustomAttachmentPickerSelectionBar } from '../components/AttachmentPickerSelectionBar.tsx';

export type ChannelScreenNavigationProp = NativeStackNavigationProp<
  StackNavigatorParamList,
  'ChannelScreen'
>;
export type ChannelScreenRouteProp = RouteProp<StackNavigatorParamList, 'ChannelScreen'>;
export type ChannelScreenProps = {
  navigation: ChannelScreenNavigationProp;
  route: ChannelScreenRouteProp;
};

export type ChannelHeaderProps = {
  channel: StreamChatChannel;
  /** Whether a parent already applies the top safe-area inset. */
  inSafeArea?: boolean;
  /** Replaces the default back behaviour. */
  onBack?: () => void;
};

export const ChannelHeader: React.FC<ChannelHeaderProps> = ({ channel, inSafeArea, onBack }) => {
  const { closePicker } = useAttachmentPickerContext();
  const membersStatus = useChannelMembersStatus(channel);
  const displayName = useChannelPreviewDisplayName(channel);
  const isOnline = useSettledWSConnectionHealth();
  const { chatClient } = useAppContext();
  const navigation = useNavigation<ChannelScreenNavigationProp>();

  const onBackPress = useCallback(() => {
    if (!navigation.canGoBack()) {
      // if no previous screen was present in history, go to the list screen
      // this can happen when opened through push notification
      navigation.reset({ index: 0, routes: [{ name: 'MessagingScreen' }] });
    } else {
      navigation.goBack();
    }
  }, [navigation]);

  useCreateDraftFocusEffect();

  const onRightContentPress = useCallback(() => {
    closePicker();
    navigation.navigate('ChannelDetailsScreen', {
      channel,
    });
  }, [channel, closePicker, navigation]);

  if (!channel || !chatClient) {
    return null;
  }

  return (
    <ScreenHeader
      inSafeArea={inSafeArea}
      onBack={onBack ?? onBackPress}
      // eslint-disable-next-line react/no-unstable-nested-components
      RightContent={() => (
        <Pressable
          accessibilityRole='button'
          onPress={onRightContentPress}
          style={({ pressed }) => ({
            alignItems: 'center',
            height: 48,
            justifyContent: 'center',
            opacity: pressed ? 0.5 : 1,
            width: 48,
          })}
        >
          <ChannelAvatar channel={channel} size='lg' />
        </Pressable>
      )}
      showUnreadCountBadge
      Subtitle={isOnline ? undefined : NetworkDownIndicator}
      subtitleText={membersStatus}
      titleText={displayName}
    />
  );
};

type MessageListWithBenchmarkToolsProps = {
  channel: StreamChatChannel;
  children: React.ReactNode;
  client: StreamChat;
  messageListImplementation: string;
  messageListMode: string;
  messageListPruning?: number;
};

const MessageListWithBenchmarkTools = ({
  channel,
  children,
  client,
  messageListImplementation,
  messageListMode,
  messageListPruning,
}: MessageListWithBenchmarkToolsProps) => {
  const websocketBenchmarkTelemetry = useWebSocketBenchmarkTelemetry();
  const { recordMessageListChange } = websocketBenchmarkTelemetry;

  useEffect(() => {
    const unsubscribe = channel.messagePaginator.state.subscribe((nextState, previousState) => {
      if (!previousState || nextState.items === previousState.items) {
        return;
      }

      recordMessageListChange({
        nextLength: nextState.items?.length ?? 0,
        previousLength: previousState.items?.length ?? 0,
      });
    });

    return unsubscribe;
  }, [channel, recordMessageListChange]);

  return (
    <>
      <Profiler
        id={`SampleAppMessageList:${messageListImplementation}`}
        onRender={websocketBenchmarkTelemetry.onMessageListRender}
      >
        {children}
      </Profiler>
      <WebSocketEventPromptDialog
        channel={channel}
        client={client}
        messageListImplementation={messageListImplementation}
        messageListMode={messageListMode}
        messageListPruning={messageListPruning}
        telemetry={websocketBenchmarkTelemetry}
      />
    </>
  );
};

// Either provide channel or channelId.
export const ChannelScreen: React.FC<ChannelScreenProps> = ({ navigation, route }) => {
  const { channel: channelFromProp, channelId, messageId } = route.params;
  const {
    chatClient,
    messageListImplementation,
    messageListMode,
    messageListPruning,
    messageInputFloating,
    perfBenchmarkingEnabled,
  } = useAppContext();
  const {
    theme: { semantics, colors },
  } = useTheme() as unknown as { theme: StreamThemeWithColors };
  const { t } = useTranslationContext();
  const { setThread } = useStreamChatContext();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<LocalMessage | undefined>(undefined);

  const [channel, setChannel] = useState<StreamChatChannel | undefined>(channelFromProp);
  useLeaveGoneChannel(channel);

  useLayoutEffect(() => {
    if (!channel || !messageId) {
      return;
    }
    channel.messagePaginator
      .jumpToMessage(messageId, {
        focusReason: 'jump-to-message',
        focusSignalTtlMs: DEFAULT_HIGHLIGHT_DURATION,
      })
      .catch((error: unknown) => console.warn('Jump to message failed:', error));
  }, [channel, messageId]);

  /**
   * Message-list pruning is state-layer configuration now, not a `<Channel>` prop: the paginator
   * bounds its own loaded window. Set on the instance so the secret-menu toggle applies to the open
   * channel without a reload; `undefined` restores an unbounded list.
   */
  useEffect(() => {
    channel?.messagePaginator.updateConfig({ maxLoadedItems: messageListPruning });
  }, [channel, messageListPruning]);

  useEffect(() => {
    const initChannel = async () => {
      if (!chatClient || !channelId || channelFromProp) {
        return;
      }

      const newChannel = chatClient?.channel('messaging', channelId);
      try {
        if (!newChannel?.initialized) {
          await newChannel?.watch();
        }
      } catch (error) {
        console.log('An error has occurred while watching the channel: ', error);
      }
      setChannel(newChannel);
    };

    initChannel();
  }, [channelFromProp, channelId, chatClient]);

  const { setInputRef } = useScreenReaderComposerFocusEffect();

  const onPressMessage: NonNullable<React.ComponentProps<typeof Channel>['onPressMessage']> = (
    payload,
  ) => {
    const { message, defaultHandler, emitter } = payload;
    const { shared_location } = message ?? {};
    if (emitter === 'messageContent' && shared_location) {
      navigation.navigate('MapScreen', shared_location);
    }
    defaultHandler?.();
  };

  const onThreadSelect = useCallback(
    (thread: Thread) => {
      if (!channel) {
        return;
      }

      if (messageId) {
        navigation.setParams({ messageId: undefined });
      }

      setThread(thread);
      navigation.navigate('ThreadScreen', {
        channel,
        thread,
        targetedMessageId: undefined,
      });
    },
    [channel, messageId, navigation, setThread],
  );

  const onAlsoSentToChannelHeaderPress = useCallback(
    ({ targetedMessageId, thread }: AlsoSentToChannelHeaderPressPayload) => {
      if (!channel || !thread) {
        return;
      }

      if (messageId) {
        navigation.setParams({ messageId: undefined });
      }

      setThread(thread);
      const params: StackNavigatorParamList['ThreadScreen'] = {
        channel,
        targetedMessageId,
        thread,
      };
      const hasThreadInStack = navigation.getState().routes.some((stackRoute) => {
        if (stackRoute.name !== 'ThreadScreen') {
          return false;
        }
        const routeParams = stackRoute.params as
          | StackNavigatorParamList['ThreadScreen']
          | undefined;
        const routeChannelId = routeParams?.channel?.id;
        return routeParams?.thread.id === thread.id && routeChannelId === channel.id;
      });

      if (hasThreadInStack) {
        navigation.popTo('ThreadScreen', params);
        return;
      }

      navigation.navigate('ThreadScreen', params);
    },
    [channel, messageId, navigation, setThread],
  );

  const onScheduledMessagesBannerPress = useCallback(
    ({ channel: bannerChannel }: { channel: StreamChatChannel }) =>
      navigation.navigate('ScheduledMessagesScreen', { channel: bannerChannel }),
    [navigation],
  );

  const handleMessageInfo = useCallback((message: LocalMessage) => {
    setSelectedMessage(message);
    setModalVisible(true);
  }, []);

  const handleMessageInfoClose = useCallback(() => {
    setModalVisible(false);
  }, []);

  const messageActions = useCallback(
    (params: MessageActionsParams) => {
      if (!chatClient) {
        return [];
      }
      return channelMessageActions({
        params,
        chatClient,
        t,
        colors,
        semantics,
        handleMessageInfo,
      });
    },
    [chatClient, t, colors, semantics, handleMessageInfo],
  );

  if (!channel || !chatClient) {
    return null;
  }

  const messageList =
    messageListImplementation === 'flashlist' ? (
      <MessageFlashList
        onThreadSelect={onThreadSelect}
        isLiveStreaming={messageListMode === 'livestream'}
      />
    ) : (
      <MessageList
        onThreadSelect={onThreadSelect}
        isLiveStreaming={messageListMode === 'livestream'}
      />
    );

  const messageListElement = perfBenchmarkingEnabled ? (
    <MessageListWithBenchmarkTools
      channel={channel}
      client={chatClient}
      messageListImplementation={messageListImplementation}
      messageListMode={messageListMode}
      messageListPruning={messageListPruning}
    >
      {messageList}
    </MessageListWithBenchmarkTools>
  ) : (
    messageList
  );

  return (
    <SafeAreaView
      collapsable={false}
      edges={['left', 'right']}
      onAccessibilityEscape={() => navigation.goBack()}
      style={[styles.flex, { backgroundColor: 'transparent' }]}
    >
      <Channel
        audioRecordingEnabled={true}
        audioRecordingPauseEnabled={true}
        channel={channel}
        setInputRef={setInputRef}
        messageInputFloating={messageInputFloating}
        onPressMessage={onPressMessage}
        // Not while deep-linking: opening at the first unread and jumping to a specific message are
        // two different answers to "where should this list start", and `<Channel>` cannot see a jump
        // that is still in flight — `jumpToMessage` only emits its focus signal once the query lands.
        // `<Channel messageId>` used to encode this precedence internally; the caller states it now.
        initialScrollToFirstUnreadMessage={!messageId}
        keyboardVerticalOffset={0}
        messageActions={messageActions}
        onAlsoSentToChannelHeaderPress={onAlsoSentToChannelHeaderPress}
        onScheduledMessagesBannerPress={onScheduledMessagesBannerPress}
      >
        <PortalWhileClosingView portalHostName='overlay-header' portalName='channel-header'>
          <ChannelHeader channel={channel} />
        </PortalWhileClosingView>
        {messageListElement}
        <AITypingIndicatorView channel={channel} />
        <MessageComposer />
        {modalVisible && (
          <MessageInfoBottomSheet
            visible={modalVisible}
            message={selectedMessage}
            onClose={handleMessageInfoClose}
          />
        )}
      </Channel>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
