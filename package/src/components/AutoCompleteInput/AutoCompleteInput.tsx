import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { TextInputProps, TextInputSelectionChangeEvent } from 'react-native';
import { I18nManager, Platform, TextInput as RNTextInput, StyleSheet } from 'react-native';

import Animated from 'react-native-reanimated';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { MessageComposerConfig, TextComposerState } from 'stream-chat';

import { useAnimationsContext } from '../../contexts/animationsContext/AnimationsContext';
import type { ChannelContextValue } from '../../contexts/channelContext/ChannelContext';
import { useChannelContext } from '../../contexts/channelContext/ChannelContext';
import { useMessageComposer } from '../../contexts/messageInputContext/hooks/useMessageComposer';
import type { MessageInputContextValue } from '../../contexts/messageInputContext/MessageInputContext';
import { useMessageInputContext } from '../../contexts/messageInputContext/MessageInputContext';
import { useTheme } from '../../contexts/themeContext/ThemeContext';
import type { TranslationContextValue } from '../../contexts/translationContext/TranslationContext';
import { useTranslationContext } from '../../contexts/translationContext/TranslationContext';

import { useStableCallback } from '../../hooks';
import type { TextInputRef } from '../../types/react-native-compat';
import { useCooldownRemaining } from '../MessageInput/hooks/useCooldownRemaining';

export type TextInputOverrideComponent =
  | typeof RNTextInput
  | React.ComponentClass<TextInputProps>
  | React.ForwardRefExoticComponent<TextInputProps & React.RefAttributes<TextInputRef>>;

type AnimatedTextInputRendererProps = TextInputProps & {
  TextInputComponent: TextInputOverrideComponent;
};

const TextInputRenderer = React.forwardRef<TextInputRef, AnimatedTextInputRendererProps>(
  ({ TextInputComponent: Component, ...props }, ref) => <Component {...props} ref={ref} />,
);

const AnimatedTextInputRenderer = Animated.createAnimatedComponent(TextInputRenderer);

const setRef = <T,>(ref: React.Ref<T> | undefined, value: T | null) => {
  if (!ref) {
    return;
  }

  if (typeof ref === 'function') {
    ref(value);
    return;
  }

  (ref as React.RefObject<T | null>).current = value;
};

type AutoCompleteInputPropsWithContext = TextInputProps &
  Pick<ChannelContextValue, 'channel'> &
  Pick<MessageInputContextValue, 'setInputBoxRef'> &
  Pick<TranslationContextValue, 't'> & {
    /** Passed in by `MessageComposer` rather than read from context, to avoid extra re-renders. */
    cooldownRemainingSeconds?: number;
    TextInputComponent?: TextInputOverrideComponent;
  };

type AutoCompleteInputProps = Partial<AutoCompleteInputPropsWithContext>;

const textComposerStateSelector = (state: TextComposerState) => ({
  command: state.command,
  text: state.text,
});

const configStateSelector = (state: MessageComposerConfig) => ({
  enabled: state.text.enabled,
  maxLengthOnSend: state.text.maxLengthOnSend,
});

const MAX_NUMBER_OF_LINES = 5;
const LINE_HEIGHT = 20;
const INPUT_VERTICAL_PADDING = Platform.OS === 'ios' ? 7 : 12;

const commandPlaceHolders: Record<string, string> = {
  giphy: 'Search GIFs',
  ban: '@username',
  unban: '@username',
  mute: '@username',
  unmute: '@username',
};

const AutoCompleteInputWithContext = (props: AutoCompleteInputPropsWithContext) => {
  const animations = useAnimationsContext();
  const styles = useStyles();
  const {
    // Unused: destructured only to keep the channel out of `...rest`, which is spread onto the
    // TextInput, so it is not serialized into native props.
    channel: _channel,
    cooldownRemainingSeconds,
    setInputBoxRef,
    t,
    TextInputComponent = RNTextInput,
    placeholder,
    ...rest
  } = props;
  const [localText, setLocalText] = useState('');
  const messageComposer = useMessageComposer();
  const { textComposer } = messageComposer;
  const { command, text } = useStateStore(textComposer.state, textComposerStateSelector);
  const { enabled, maxLengthOnSend } = useStateStore(
    messageComposer.configState,
    configStateSelector,
  );

  // `onChangeText` carries no cursor info and iOS and Android fire it and `onSelectionChange` in
  // different orders, so the latest text and selection are held in refs and forwarded together.
  const latestTextRef = useRef('');
  const latestSelectionRef = useRef<{ end: number; start: number }>({
    end: 0,
    start: 0,
  });
  const flushHandleRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flushChange = useCallback(() => {
    flushHandleRef.current = null;
    textComposer.handleChange({
      selection: latestSelectionRef.current,
      text: latestTextRef.current,
    });
  }, [textComposer]);

  // Deferred a task so both `onChangeText` and `onSelectionChange` land first, whatever the order.
  const scheduleChange = useCallback(() => {
    if (flushHandleRef.current !== null) return;
    flushHandleRef.current = setTimeout(flushChange, 0);
  }, [flushChange]);

  useEffect(() => {
    return () => {
      if (flushHandleRef.current !== null) {
        clearTimeout(flushHandleRef.current);
        flushHandleRef.current = null;
      }
    };
  }, []);

  // The composer's resolved limit rather than the raw `max_message_length` channel flag: the flag
  // is an upper bound on `text.maxLengthOnSend`, which also reflects `client.config`.
  const maxMessageLength = maxLengthOnSend;

  const numberOfLines = useMemo(() => {
    return props.numberOfLines ?? MAX_NUMBER_OF_LINES;
  }, [props.numberOfLines]);

  useEffect(() => {
    setLocalText(text);
    // Resync the refs only for changes from outside (clear after send, draft restore, `setText`).
    // Our own changes already updated `latestTextRef`, and resetting the selection would discard
    // what `onSelectionChange` just reported.
    if (text !== latestTextRef.current) {
      latestTextRef.current = text;
      latestSelectionRef.current = { end: text.length, start: text.length };
    }
  }, [text]);

  const nativeInputRef = useRef<TextInputRef | null>(null);

  const clearState = useCallback(() => {
    setLocalText('');
    // iOS `UITextView` caches its intrinsic content size while focused, so clearing `value` after a
    // multiline send keeps the tall size until blur (seen on RN 0.85.3). Setting the native prop
    // forces it to recompute.
    if (Platform.OS === 'ios') {
      nativeInputRef.current?.setNativeProps({ text: '' });
    }
  }, []);

  const restoreState = useStableCallback((restoredText: string) => {
    setLocalText(restoredText);
  });

  const setExtendedInputRef = useCallback(
    (ref: TextInputRef | null) => {
      nativeInputRef.current = ref;
      if (!ref) {
        setRef(setInputBoxRef, null);
        return;
      }

      const inputBoxRef = Object.assign(ref, {
        clearState,
        restoreState,
      });
      setRef(setInputBoxRef, inputBoxRef);
    },
    [clearState, restoreState, setInputBoxRef],
  );

  const handleSelectionChange = useCallback(
    (e: TextInputSelectionChangeEvent) => {
      const { selection } = e.nativeEvent;
      latestSelectionRef.current = selection;
      textComposer.setSelection(selection);
      scheduleChange();
    },
    [scheduleChange, textComposer],
  );

  const onChangeTextHandler = useCallback(
    (newText: string) => {
      setLocalText(newText);
      latestTextRef.current = newText;
      scheduleChange();
    },
    [scheduleChange],
  );

  const {
    theme: {
      messageComposer: { inputBox },
      semantics,
    },
  } = useTheme();

  const placeholderText = useMemo(() => {
    return placeholder
      ? placeholder
      : command
        ? commandPlaceHolders[command.name ?? '']
        : cooldownRemainingSeconds
          ? t('autoCompleteInput.slowMode.placeholder', 'Slow mode, wait {{seconds}}s...', {
              seconds: cooldownRemainingSeconds,
            })
          : t('autoCompleteInput.placeholder', 'Send a message');
  }, [command, cooldownRemainingSeconds, t, placeholder]);

  return (
    <AnimatedTextInputRenderer
      TextInputComponent={TextInputComponent}
      layout={animations.transitions.composerContent.layout}
      autoFocus={!!command}
      editable={enabled}
      maxLength={maxMessageLength}
      multiline
      onChangeText={onChangeTextHandler}
      onSelectionChange={handleSelectionChange}
      placeholder={placeholderText}
      placeholderTextColor={semantics.inputTextPlaceholder}
      ref={setExtendedInputRef}
      style={[
        styles.inputBox,
        {
          maxHeight: LINE_HEIGHT * numberOfLines + INPUT_VERTICAL_PADDING * 2,
          paddingLeft: command ? 0 : 16,
          paddingRight: command ? 4 : 8,
          textAlign: I18nManager.isRTL ? 'right' : 'left',
        },
        inputBox,
      ]}
      testID='auto-complete-text-input'
      value={localText}
      {...rest}
    />
  );
};

const areEqual = (
  prevProps: AutoCompleteInputPropsWithContext,
  nextProps: AutoCompleteInputPropsWithContext,
) => {
  const {
    channel: prevChannel,
    cooldownRemainingSeconds: prevCooldownRemainingSeconds,
    t: prevT,
  } = prevProps;
  const {
    channel: nextChannel,
    cooldownRemainingSeconds: nextCooldownRemainingSeconds,
    t: nextT,
  } = nextProps;

  const tEqual = prevT === nextT;
  if (!tEqual) {
    return false;
  }

  const cooldownRemainingSecondsEqual =
    prevCooldownRemainingSeconds === nextCooldownRemainingSeconds;
  if (!cooldownRemainingSecondsEqual) {
    return false;
  }

  const channelEqual = prevChannel.cid === nextChannel.cid;
  if (!channelEqual) {
    return false;
  }

  return true;
};

const MemoizedAutoCompleteInput = React.memo(
  AutoCompleteInputWithContext,
  areEqual,
) as typeof AutoCompleteInputWithContext;

export const AutoCompleteInput = (props: AutoCompleteInputProps) => {
  const { setInputBoxRef } = useMessageInputContext();
  const { t } = useTranslationContext();
  const { channel } = useChannelContext();
  const cooldownRemainingSeconds = useCooldownRemaining();

  return (
    <MemoizedAutoCompleteInput
      {...{
        channel,
        setInputBoxRef,
        t,
        cooldownRemainingSeconds,
      }}
      {...props}
    />
  );
};

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(() => {
    return StyleSheet.create({
      inputBox: {
        color: semantics.inputTextDefault,
        flex: 1,
        fontSize: 16,
        includeFontPadding: false, // Android vertical text centering
        lineHeight: 20,
        paddingLeft: 16,
        paddingVertical: 12,
        textAlignVertical: 'center', // Android vertical text centering
        alignSelf: 'center',
      },
    });
  }, [semantics]);
};

AutoCompleteInput.displayName = 'AutoCompleteInput{messageComposer{inputBox}}';
