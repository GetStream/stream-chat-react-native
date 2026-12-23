import type React from 'react';
import { useCallback, useLayoutEffect } from 'react';
import { StyleSheet } from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { Thread as ThreadInstance, ThreadState } from 'stream-chat';
import type {
  AlsoSentToChannelHeaderPressPayload,
  MessageActionsParams,
} from 'stream-chat-react-native';
import {
  DEFAULT_HIGHLIGHT_DURATION,
  MessageComposer,
  MessageFlashList,
  MessageList,
  PortalWhileClosingView,
  Thread,
  useChatContext,
  useTheme,
  useTranslationContext,
  useTypingString,
} from 'stream-chat-react-native';
import { useStateStore } from 'stream-chat-react-native';

import { ScreenHeader } from '../components/ScreenHeader';

import { useAppContext } from '../context/AppContext.ts';
import { useStreamChatContext } from '../context/StreamChatContext.tsx';
import { useLeaveGoneChannel } from '../hooks/useLeaveGoneChannel';
import { useLegacyColors } from '../theme/useLegacyColors';
import type { StackNavigatorParamList } from '../types';
import { channelMessageActions } from '../utils/messageActions.tsx';
import { useCreateDraftFocusEffect } from '../utils/useCreateDraftFocusEffect.tsx';
import { useScreenReaderComposerFocusEffect } from '../utils/useScreenReaderComposerFocusEffect.tsx';

// import { CustomAttachmentPickerSelectionBar } from '../components/AttachmentPickerSelectionBar.tsx';

const selector = (nextValue: ThreadState) => ({ parentMessage: nextValue.parentMessage }) as const;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

type ThreadScreenNavigationProp = NativeStackNavigationProp<
  StackNavigatorParamList,
  'ThreadScreen'
>;
type ThreadScreenRouteProp = RouteProp<StackNavigatorParamList, 'ThreadScreen'>;

type ThreadScreenProps = {
  navigation: ThreadScreenNavigationProp;
  route: ThreadScreenRouteProp;
};

export type ThreadHeaderProps = {
  thread: ThreadInstance;
};

const ThreadHeader: React.FC<ThreadHeaderProps> = ({ thread }) => {
  const typing = useTypingString();
  const { parentMessage } = useStateStore(thread.state, selector);
  const subtitleText = parentMessage?.user?.name;

  useCreateDraftFocusEffect();

  return (
    <ScreenHeader
      subtitleText={typing ? typing : `with ${subtitleText}`}
      titleText='Thread Reply'
    />
  );
};

export const ThreadScreen: React.FC<ThreadScreenProps> = ({ navigation, route }) => {
  const { channel, thread, targetedMessageId: targetedMessageIdFromParams } = route.params;

  /**
   * Targeting a reply. Jumping is the paginator's job, so the caller does it. This screen is a
   * thread, so the target lives in the THREAD's reply paginator, not the channel's.
   *
   * `useLayoutEffect`, not `useEffect`: React runs layout effects before passive ones, and the
   * message list picks its initial anchor in a passive effect — so the jump lands first and there
   * is no scroll-then-jump.
   */
  useLayoutEffect(() => {
    if (!targetedMessageIdFromParams) {
      return;
    }
    thread.messagePaginator
      .jumpToMessage(targetedMessageIdFromParams, {
        focusReason: 'jump-to-message',
        focusSignalTtlMs: DEFAULT_HIGHLIGHT_DURATION,
      })
      .catch((error: unknown) => console.warn('Jump to reply failed:', error));
  }, [thread, targetedMessageIdFromParams]);
  const {
    theme: { semantics },
  } = useTheme();
  const { white } = useLegacyColors();
  const { client: chatClient } = useChatContext();
  const { t } = useTranslationContext();
  const { setThread } = useStreamChatContext();
  const { messageInputFloating, messageListImplementation } = useAppContext();

  const { setInputRef } = useScreenReaderComposerFocusEffect();
  useLeaveGoneChannel(channel);

  const onPressMessage: NonNullable<React.ComponentProps<typeof Thread>['onPressMessage']> = (
    payload,
  ) => {
    const { message, defaultHandler, emitter } = payload;
    const { shared_location } = message ?? {};
    if (emitter === 'messageContent' && shared_location) {
      navigation.navigate('MapScreen', shared_location);
    }
    defaultHandler?.();
  };

  const messageActions = useCallback(
    (params: MessageActionsParams) => {
      if (!chatClient) {
        return [];
      }
      return channelMessageActions({
        params,
        chatClient,
        handleMessageInfo: () => undefined,
        semantics,
        t,
      });
    },
    [chatClient, semantics, t],
  );

  const onThreadDismount = useCallback(() => {
    setThread(null);
  }, [setThread]);

  const onAlsoSentToChannelHeaderPress = useCallback(
    ({ targetedMessageId }: AlsoSentToChannelHeaderPressPayload) => {
      const params: StackNavigatorParamList['ChannelScreen'] = {
        channel,
        messageId: targetedMessageId,
      };
      const hasChannelInStack = navigation.getState().routes.some((stackRoute) => {
        if (stackRoute.name !== 'ChannelScreen') {
          return false;
        }
        const routeParams = stackRoute.params as
          | StackNavigatorParamList['ChannelScreen']
          | undefined;
        const routeChannelId = routeParams?.channel?.id ?? routeParams?.channelId;
        return routeChannelId === channel.id;
      });

      if (hasChannelInStack) {
        navigation.popTo('ChannelScreen', params);
        return;
      }

      navigation.navigate('ChannelScreen', params);
    },
    [channel, navigation],
  );

  const onScheduledMessagesBannerPress = useCallback(
    () => navigation.navigate('ScheduledMessagesScreen', { channel, thread }),
    [channel, navigation, thread],
  );

  return (
    <SafeAreaView
      collapsable={false}
      edges={['left', 'right']}
      onAccessibilityEscape={() => navigation.goBack()}
      style={[styles.container, { backgroundColor: white }]}
    >
      <Thread
        audioRecordingEnabled={true}
        audioRecordingPauseEnabled={true}
        setInputRef={setInputRef}
        keyboardVerticalOffset={0}
        messageActions={messageActions}
        messageInputFloating={messageInputFloating}
        onPressMessage={onPressMessage}
        thread={thread}
        onAlsoSentToChannelHeaderPress={onAlsoSentToChannelHeaderPress}
        onScheduledMessagesBannerPress={onScheduledMessagesBannerPress}
        onThreadDismount={onThreadDismount}
      >
        <PortalWhileClosingView portalHostName='overlay-header' portalName='channel-header'>
          <ThreadHeader thread={thread} />
        </PortalWhileClosingView>
        {messageListImplementation === 'flashlist' ? <MessageFlashList /> : <MessageList />}
        <MessageComposer />
      </Thread>
    </SafeAreaView>
  );
};
