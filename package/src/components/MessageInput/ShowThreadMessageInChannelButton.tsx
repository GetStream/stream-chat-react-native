import React, { useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import Animated from 'react-native-reanimated';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { MessageComposerState } from 'stream-chat';

import { useAnimationsContext } from '../../contexts/animationsContext/AnimationsContext';
import { useComponentsContext } from '../../contexts/componentsContext/ComponentsContext';
import { useMessageComposer } from '../../contexts/messageInputContext/hooks/useMessageComposer';
import { useTheme } from '../../contexts/themeContext/ThemeContext';
import type { ThreadContextValue } from '../../contexts/threadContext/ThreadContext';
import { useThreadContext } from '../../contexts/threadContext/ThreadContext';
import type { TranslationContextValue } from '../../contexts/translationContext/TranslationContext';
import { useTranslationContext } from '../../contexts/translationContext/TranslationContext';
import { primitives } from '../../theme';

const stateSelector = (state: MessageComposerState) => ({
  showReplyInChannel: state.showReplyInChannel,
});

export type ShowThreadMessageInChannelButtonWithContextProps = Pick<
  ThreadContextValue,
  'allowThreadMessagesInChannel' | 'thread'
> &
  Pick<TranslationContextValue, 't'>;

export const ShowThreadMessageInChannelButtonWithContext = (
  props: ShowThreadMessageInChannelButtonWithContextProps,
) => {
  const animations = useAnimationsContext();
  const styles = useStyles();
  const { icons } = useComponentsContext();
  const { allowThreadMessagesInChannel, t, thread } = props;
  const messageComposer = useMessageComposer();
  const { showReplyInChannel } = useStateStore(messageComposer.state, stateSelector);

  const {
    theme: {
      messageComposer: {
        showThreadMessageInChannelButton: {
          check,
          checkBoxActive,
          checkBoxInactive,
          container,
          innerContainer,
          text,
        },
      },
      semantics,
    },
  } = useTheme();

  const onPressHandler = useCallback(() => {
    messageComposer.toggleShowReplyInChannel();
  }, [messageComposer]);

  if (!thread || !allowThreadMessagesInChannel) {
    return null;
  }

  return (
    <Animated.View
      layout={animations.transitions.composerContent.layout}
      style={[styles.container, container]}
      testID='show-thread-message-in-channel-button'
    >
      <Pressable onPress={onPressHandler} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
        <View style={[styles.innerContainer, innerContainer]}>
          <View
            style={[
              styles.checkBox,
              showReplyInChannel
                ? {
                    backgroundColor: semantics.controlRadioCheckBgSelected,
                    borderWidth: 0,
                    ...checkBoxActive,
                  }
                : { ...checkBoxInactive },
            ]}
          >
            {showReplyInChannel && (
              <icons.Check
                width={16}
                height={16}
                stroke={semantics.controlRadioCheckIcon}
                {...check}
              />
            )}
          </View>
          <Text style={[styles.text, text]}>
            {t('messageInput.alsoSendToChannel.label', 'Also send to channel')}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
};

const areEqual = (
  prevProps: ShowThreadMessageInChannelButtonWithContextProps,
  nextProps: ShowThreadMessageInChannelButtonWithContextProps,
) => {
  const {
    allowThreadMessagesInChannel: prevAllowThreadMessagesInChannel,
    t: prevT,
    thread: prevThread,
  } = prevProps;
  const {
    allowThreadMessagesInChannel: nextAllowThreadMessagesInChannel,
    t: nextT,
    thread: nextThread,
  } = nextProps;

  const tEqual = prevT === nextT;
  if (!tEqual) {
    return false;
  }

  const threadEqual = prevThread === nextThread;
  if (!threadEqual) {
    return false;
  }

  const allowThreadMessagesInChannelEqual =
    prevAllowThreadMessagesInChannel === nextAllowThreadMessagesInChannel;
  if (!allowThreadMessagesInChannelEqual) {
    return false;
  }

  return true;
};

const MemoizedShowThreadMessageInChannelButton = React.memo(
  ShowThreadMessageInChannelButtonWithContext,
  areEqual,
) as typeof ShowThreadMessageInChannelButtonWithContext;

export type ShowThreadMessageInChannelButtonProps =
  Partial<ShowThreadMessageInChannelButtonWithContextProps>;

export const ShowThreadMessageInChannelButton = (props: ShowThreadMessageInChannelButtonProps) => {
  const { t } = useTranslationContext();
  const { allowThreadMessagesInChannel, thread } = useThreadContext();

  return (
    <MemoizedShowThreadMessageInChannelButton
      {...{
        allowThreadMessagesInChannel,
        t,
        thread,
      }}
      {...props}
    />
  );
};

ShowThreadMessageInChannelButton.displayName =
  'ShowThreadMessageInChannelButton{messageComposer{showThreadMessageInChannelButton}}';

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(
    () =>
      StyleSheet.create({
        checkBox: {
          alignItems: 'center',
          borderRadius: primitives.radiusSm,
          borderColor: semantics.controlRadioCheckBorder,
          borderWidth: 1,
          height: 20,
          justifyContent: 'center',
          width: 20,
        },
        container: {
          flexDirection: 'row',
          paddingLeft: primitives.spacingSm,
          paddingBottom: primitives.spacingSm,
        },
        innerContainer: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: primitives.spacingXs,
        },
        text: {
          fontSize: primitives.typographyFontSizeXs,
          lineHeight: primitives.typographyLineHeightTight,
          color: semantics.textTertiary,
        },
      }),
    [semantics],
  );
};
