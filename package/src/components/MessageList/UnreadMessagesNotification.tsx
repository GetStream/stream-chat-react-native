import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { UnreadSnapshotState } from 'stream-chat';

import { DEFAULT_HIGHLIGHT_DURATION } from './hooks/useMessageListFocus';

import { useChannelContext } from '../../contexts/channelContext/ChannelContext';
import { useComponentsContext } from '../../contexts/componentsContext/ComponentsContext';
import { useTheme } from '../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../contexts/translationContext/TranslationContext';
import { primitives } from '../../theme';
import { MarkReadFunctionOptions } from '../Channel/Channel';
import { useNotificationApi } from '../Notifications';
import { Button } from '../ui';

export type UnreadMessagesNotificationProps = {
  /**
   * Marks the channel as read. Passed down from the message list so the notification shares the
   * list's throttled `markRead` instance.
   */
  markRead?: (options?: MarkReadFunctionOptions) => void;
  /** Called when the dismiss button is pressed. Defaults to calling `markRead`. */
  onCloseHandler?: () => void;
  /** Called when the notification is pressed. Defaults to jumping to the first unread message. */
  onPressHandler?: () => Promise<void>;
};

const unreadCountSelector = (snapshot: UnreadSnapshotState) => ({
  count: snapshot.unreadCount,
});

export const UnreadMessagesNotification = (props: UnreadMessagesNotificationProps) => {
  const { markRead, onCloseHandler, onPressHandler } = props;
  const { t } = useTranslationContext();
  const { icons } = useComponentsContext();
  const { channel } = useChannelContext();
  const { addNotification } = useNotificationApi();
  const { count } = useStateStore(
    channel.messagePaginator.unreadStateSnapshot,
    unreadCountSelector,
  );

  const handleOnPress = async () => {
    if (onPressHandler) {
      await onPressHandler();
    } else {
      try {
        // The paginator emits `messageFocusSignal`, which drives both the highlight and the scroll.
        await channel.messagePaginator.jumpToTheFirstUnreadMessage({
          focusSignalTtlMs: DEFAULT_HIGHLIGHT_DURATION,
        });
      } catch (error) {
        addNotification({
          message: t(
            'channel.jumpToFirstUnreadFailed.error',
            'Failed to jump to the first unread message',
          ),
          options: {
            ...(error instanceof Error ? { originalError: error } : {}),
            severity: 'error',
            type: 'channel:jumpToFirstUnread:failed',
          },
          origin: {
            context: { feature: 'jumpToFirstUnread' },
            emitter: 'UnreadMessagesNotification',
          },
        });
      }
    }
  };

  const handleClose = async () => {
    if (onCloseHandler) {
      await onCloseHandler();
    } else {
      await markRead?.();
    }
  };

  const styles = useStyles();

  return (
    <View style={styles.container} testID='unread-messages-notification'>
      <View style={styles.leftButtonContainer}>
        <Button
          variant='secondary'
          type='ghost'
          LeadingIcon={icons.ArrowUp}
          label={
            count
              ? t('messageList.unreadMessages.withCount.label', '{{count}} unread', { count })
              : t('messageList.unreadMessages.label', 'Unread Messages')
          }
          onPress={handleOnPress}
          size='md'
          testID='unread-messages-notification-button'
        />
      </View>
      <View style={styles.rightButtonContainer}>
        <Button
          accessibilityLabelKey='messageList.dismissUnread.accessibilityLabel'
          variant='secondary'
          type='ghost'
          iconOnly
          LeadingIcon={icons.NewClose}
          onPress={handleClose}
          size='md'
          testID='unread-messages-notification-dismiss-button'
        />
      </View>
    </View>
  );
};

const useStyles = () => {
  const {
    theme: {
      messageList: {
        unreadMessagesNotification: { container, leftButtonContainer, rightButtonContainer },
      },
      semantics,
    },
  } = useTheme();
  return useMemo(
    () =>
      StyleSheet.create({
        container: {
          borderRadius: primitives.radiusMax,
          borderWidth: 1,
          borderColor: semantics.borderCoreDefault,
          backgroundColor: semantics.backgroundCoreApp,
          flexDirection: 'row',
          alignItems: 'center',
          ...primitives.lightElevation4,
          ...container,
        },
        leftButtonContainer: {
          flexShrink: 0,
          borderRightWidth: 1,
          borderRightColor: semantics.borderCoreDefault,
          ...leftButtonContainer,
        },
        rightButtonContainer: {
          flexShrink: 0,
          ...rightButtonContainer,
        },
      }),
    [semantics, container, leftButtonContainer, rightButtonContainer],
  );
};
