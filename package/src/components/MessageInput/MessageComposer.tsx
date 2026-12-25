import React, { useEffect, useMemo } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import {
  type ChannelDataState,
  type ChannelWatchState,
  type MembersState,
  type UserResponse,
} from 'stream-chat';

import { MicPositionProvider } from './contexts/MicPositionContext';

import { audioRecorderSelector } from './utils/audioRecorderSelectors';

import { useScreenReaderMountFocus } from '../../a11y';

import { useAttachmentPickerContext, useOwnCapabilitiesContext } from '../../contexts';
import { useAnimationsContext } from '../../contexts/animationsContext/AnimationsContext';
import type { ChannelContextValue } from '../../contexts/channelContext/ChannelContext';
import { useChannelContext } from '../../contexts/channelContext/ChannelContext';
import { useComponentsContext } from '../../contexts/componentsContext/ComponentsContext';
import type { MessageComposerAPIContextValue } from '../../contexts/messageComposerContext/MessageComposerAPIContext';
import { useMessageComposerAPIContext } from '../../contexts/messageComposerContext/MessageComposerAPIContext';
import { useMessageComposer } from '../../contexts/messageInputContext/hooks/useMessageComposer';
import type { MessageInputContextValue } from '../../contexts/messageInputContext/MessageInputContext';
import { useMessageInputContext } from '../../contexts/messageInputContext/MessageInputContext';

import { useTheme } from '../../contexts/themeContext/ThemeContext';
import type { TranslationContextValue } from '../../contexts/translationContext/TranslationContext';
import { useTranslationContext } from '../../contexts/translationContext/TranslationContext';

import { useAttachmentPickerState } from '../../hooks/useAttachmentPickerState';
import { useKeyboardVisibility } from '../../hooks/useKeyboardVisibility';
import type { AudioRecorderManagerState } from '../../state-store/audio-recorder-manager';
import type { MessageInputHeightState } from '../../state-store/message-input-height-store';
import { primitives } from '../../theme';
import { type TextInputOverrideComponent } from '../AutoCompleteInput/AutoCompleteInput';
import { useSettledWSConnectionHealth } from '../Chat/hooks/useWSConnectionState';
import { PollModal } from '../Poll/components/PollModal';
import { CreatePoll } from '../Poll/CreatePollContent';
import { PortalWhileClosingView } from '../UIComponents/PortalWhileClosingView';

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(() => {
    return StyleSheet.create({
      autocompleteInputContainer: {
        flex: 1,
        flexShrink: 1,
        minWidth: 0,
      },
      container: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: primitives.spacingXs,
        justifyContent: 'space-between',
      },
      contentContainer: {
        gap: primitives.spacingXxs,
        overflow: 'hidden',
        paddingHorizontal: primitives.spacingXs,
      },
      floatingWrapper: {
        left: 0,
        position: 'absolute',
        right: 0,
      },
      giphyContainer: {
        padding: primitives.spacingXs,
      },
      inputBoxContainer: {
        flex: 1,
      },
      inputBoxWrapper: {
        borderRadius: 24,
        borderWidth: 1,
        flex: 1,
        flexDirection: 'row',
        backgroundColor: semantics.backgroundCoreElevation1,
        borderColor: semantics.borderCoreDefault,
      },
      inputButtonsContainer: {
        alignSelf: 'flex-end',
      },
      inputContainer: {
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'space-between',
      },
      micButtonContainer: {},
      outputButtonsContainer: {
        alignSelf: 'flex-end',
        padding: primitives.spacingXs,
      },
      shadow: {
        elevation: 6,

        shadowColor: 'hsla(0, 0%, 0%, 0.24)',
        shadowOffset: { height: 4, width: 0 },
        shadowOpacity: 0.24,
        shadowRadius: 12,
      },
      suggestionsListContainer: {
        backgroundColor: 'transparent',
        position: 'absolute',
        width: '100%',
      },
      wrapper: {
        paddingHorizontal: primitives.spacingMd,
        paddingTop: primitives.spacingMd,
      },
      audioLockIndicatorWrapper: {
        position: 'absolute',
        right: primitives.spacingMd,
        padding: 4,
      },
    });
  }, [semantics]);
};

type MessageComposerPropsWithContext = { isOnline: boolean } & Pick<
  ChannelContextValue,
  'channel'
> & {
    members?: MembersState['members'];
    watchers?: ChannelWatchState['watchers'];
  } & Pick<
    MessageInputContextValue,
    | 'audioRecorderManager'
    | 'additionalTextInputProps'
    | 'audioRecordingSendOnComplete'
    | 'audioRecordingEnabled'
    | 'asyncMessagesLockDistance'
    | 'asyncMessagesMinimumPressDuration'
    | 'asyncMessagesSlideToCancelDistance'
    | 'closeAttachmentPicker'
    | 'compressImageQuality'
    | 'inputBoxRef'
    | 'messageInputFloating'
    | 'messageInputHeightStore'
    | 'uploadNewFile'
    | 'openPollCreationDialog'
    | 'closePollCreationDialog'
    | 'showPollCreationDialog'
    | 'sendMessage'
    | 'createPollOptionGap'
  > &
  Pick<TranslationContextValue, 't'> &
  Pick<MessageComposerAPIContextValue, 'clearEditingState'> &
  Pick<AudioRecorderManagerState, 'micLocked'> & {
    editing: boolean;
    isKeyboardVisible: boolean;
    TextInputComponent?: TextInputOverrideComponent;
    isRecordingStateIdle?: boolean;
    recordingStatus?: string;
  };

const messageInputHeightStoreSelector = (state: MessageInputHeightState) => ({
  height: state.height,
});

// Capabilities arrive with the channel's data, from the server or the offline database.
const capabilitiesKnownSelector = (state: ChannelDataState) => ({
  capabilitiesKnown: Array.isArray(state.data?.own_capabilities),
});

const MessageComposerWithContext = (props: MessageComposerPropsWithContext) => {
  const animations = useAnimationsContext();
  const {
    additionalTextInputProps,
    asyncMessagesLockDistance,
    asyncMessagesSlideToCancelDistance,
    channel,
    closeAttachmentPicker,
    closePollCreationDialog,
    createPollOptionGap,
    messageInputFloating,
    messageInputHeightStore,
    inputBoxRef,
    isKeyboardVisible,
    members,
    sendMessage,
    showPollCreationDialog,
    TextInputComponent,
    watchers,
    micLocked,
    isRecordingStateIdle,
    recordingStatus,
  } = props;

  const {
    AudioRecorder,
    AudioRecordingInProgress,
    AudioRecordingLockIndicator,
    AudioRecordingPreview,
    Input,
    InputView,
    MessageComposerLeadingView,
    MessageComposerTrailingView,
    MessageInputHeaderView,
    MessageInputTrailingView,
    ScheduleMessageSheet,
  } = useComponentsContext();

  const styles = useStyles();
  const { selectedPicker } = useAttachmentPickerState();
  const { attachmentPickerBottomSheetHeight, attachmentPickerPresentationStyle, bottomInset } =
    useAttachmentPickerContext();
  // A modal picker presents over the composer, so only an inline one displaces it.
  const isInlinePickerOpen = selectedPicker && attachmentPickerPresentationStyle !== 'modal';
  const messageComposer = useMessageComposer();

  const { height } = useStateStore(messageInputHeightStore.store, messageInputHeightStoreSelector);

  const {
    theme: {
      semantics,
      messageComposer: {
        container,
        floatingWrapper,
        focusedInputBoxContainer,
        inputBoxContainer,
        inputBoxWrapper,
        inputContainer,
        inputFloatingContainer,
        wrapper,
      },
    },
  } = useTheme();

  // Closes the attachment picker on unmount.
  useEffect(
    () => () => {
      closeAttachmentPicker();
    },
    [closeAttachmentPicker],
  );

  /**
   * Loads the draft of the legacy thread composer into the message composer.
   * TODO: This can be removed once we remove legacy thread composer.
   */
  useEffect(() => {
    const threadId = messageComposer.threadId;
    if (!threadId) return;

    messageComposer.getDraft();
  }, [messageComposer]);

  const getMembers = () => {
    const result: UserResponse[] = [];
    const channelMembers = members ?? channel.state.getLatestValue().members;
    if (channelMembers && Object.values(channelMembers).length) {
      Object.values(channelMembers).forEach((member) => {
        if (member.user) {
          result.push(member.user);
        }
      });
    }

    return result;
  };

  const getUsers = () => {
    const users = [...getMembers(), ...getWatchers()];

    // Deduplicate by user ID.
    const uniqueUsers: { [key: string]: UserResponse } = {};
    for (const user of users) {
      if (user && !uniqueUsers[user.id]) {
        uniqueUsers[user.id] = user;
      }
    }
    const usersArray = Object.values(uniqueUsers);

    return usersArray;
  };

  const getWatchers = () => {
    const result: UserResponse[] = [];
    const channelWatchers = watchers ?? channel.state.getLatestValue().watchers;
    if (channelWatchers && Object.values(channelWatchers).length) {
      result.push(...Object.values(channelWatchers));
    }

    return result;
  };

  // Moves screen reader focus to the input on mount when a screen reader is enabled.
  useScreenReaderMountFocus(inputBoxRef);

  const isFocused = inputBoxRef.current?.isFocused();

  const micPositionX = useSharedValue(0);
  const micPositionY = useSharedValue(0);
  const X_AXIS_POSITION = -asyncMessagesSlideToCancelDistance;
  const Y_AXIS_POSITION = -asyncMessagesLockDistance;

  const lockIndicatorAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          micPositionY.value,
          [0, Y_AXIS_POSITION],
          [0, Y_AXIS_POSITION],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));
  const slideToCancelAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(micPositionX.value, [0, X_AXIS_POSITION], [1, 0], Extrapolation.CLAMP),
  }));
  const { bottom } = useSafeAreaInsets();

  const safeAreaBottomOffset = Platform.OS === 'android' ? bottom + 16 : bottom;
  const BOTTOM_OFFSET =
    isKeyboardVisible || isInlinePickerOpen ? 16 : bottom ? safeAreaBottomOffset : 16;

  const micPositionContextValue = useMemo(
    () => ({ micPositionX, micPositionY }),
    [micPositionX, micPositionY],
  );
  return (
    <MicPositionProvider value={micPositionContextValue}>
      {messageInputFloating ? (
        <View
          style={{
            paddingBottom:
              isInlinePickerOpen && !isKeyboardVisible
                ? attachmentPickerBottomSheetHeight + bottomInset
                : 0,
          }}
        />
      ) : null}
      <Animated.View
        style={
          messageInputFloating
            ? [
                styles.floatingWrapper,
                {
                  bottom:
                    isInlinePickerOpen && !isKeyboardVisible
                      ? attachmentPickerBottomSheetHeight + bottomInset + BOTTOM_OFFSET
                      : BOTTOM_OFFSET,
                },
                floatingWrapper,
              ]
            : null
        }
        layout={animations.transitions.composer.layout}
      >
        <PortalWhileClosingView portalHostName='overlay-composer' portalName='message-composer'>
          <View
            onLayout={({
              nativeEvent: {
                layout: { height: newHeight },
              },
            }) => {
              // Only the docked wrapper pads itself for the open picker. The floating composer is
              // lifted by a spacer outside this view, so its measured height is already its own.
              messageInputHeightStore.setHeight(
                newHeight -
                  (!messageInputFloating && isInlinePickerOpen && !isKeyboardVisible
                    ? attachmentPickerBottomSheetHeight + bottomInset
                    : 0),
              );
            }}
            style={
              messageInputFloating
                ? [styles.wrapper]
                : [
                    styles.wrapper,
                    {
                      borderTopWidth: 1,
                      backgroundColor: semantics.backgroundCoreElevation1,
                      borderTopColor: semantics.borderCoreSubtle,
                      paddingBottom:
                        isInlinePickerOpen && !isKeyboardVisible
                          ? attachmentPickerBottomSheetHeight + bottomInset + BOTTOM_OFFSET
                          : BOTTOM_OFFSET,
                    },
                    wrapper,
                  ]
            }
            testID='message-composer-measured-view'
          >
            {Input ? (
              <Input additionalTextInputProps={additionalTextInputProps} getUsers={getUsers} />
            ) : (
              <View style={[styles.container, container]}>
                <MessageComposerLeadingView />
                <Animated.View
                  layout={animations.transitions.composerContent.layout}
                  style={[
                    styles.inputBoxWrapper,
                    messageInputFloating ? [styles.shadow, inputFloatingContainer] : null,
                    inputBoxWrapper,
                    isFocused ? focusedInputBoxContainer : null,
                  ]}
                >
                  <View style={[styles.inputBoxContainer, inputBoxContainer]}>
                    {recordingStatus === 'stopped' || recordingStatus === 'paused' ? (
                      <AudioRecordingPreview />
                    ) : micLocked ? (
                      <AudioRecordingInProgress />
                    ) : null}

                    <MessageInputHeaderView />

                    <Animated.View
                      style={[styles.inputContainer, inputContainer]}
                      layout={animations.transitions.composerContent.layout}
                    >
                      {!isRecordingStateIdle ? (
                        <AudioRecorder slideToCancelStyle={slideToCancelAnimatedStyle} />
                      ) : (
                        <InputView
                          TextInputComponent={TextInputComponent}
                          {...additionalTextInputProps}
                        />
                      )}

                      <MessageInputTrailingView />
                    </Animated.View>
                  </View>
                </Animated.View>
                <MessageComposerTrailingView />
              </View>
            )}
            {!isRecordingStateIdle ? (
              <View
                style={[
                  styles.audioLockIndicatorWrapper,
                  {
                    bottom: messageInputFloating ? 0 : 16,
                  },
                ]}
              >
                <AudioRecordingLockIndicator
                  messageInputHeight={height}
                  micLocked={micLocked}
                  style={lockIndicatorAnimatedStyle}
                />
              </View>
            ) : null}
          </View>
        </PortalWhileClosingView>
      </Animated.View>

      {showPollCreationDialog ? (
        <PollModal onRequestClose={closePollCreationDialog} visible={showPollCreationDialog}>
          <CreatePoll
            closePollCreationDialog={closePollCreationDialog}
            createPollOptionGap={createPollOptionGap}
            sendMessage={sendMessage}
          />
        </PollModal>
      ) : null}
      <ScheduleMessageSheet />
    </MicPositionProvider>
  );
};

const areEqual = (
  prevProps: MessageComposerPropsWithContext,
  nextProps: MessageComposerPropsWithContext,
) => {
  const {
    additionalTextInputProps: prevAdditionalTextInputProps,
    asyncMessagesLockDistance: prevAsyncMessagesLockDistance,
    asyncMessagesMinimumPressDuration: prevAsyncMessagesMinimumPressDuration,
    asyncMessagesSlideToCancelDistance: prevAsyncMessagesSlideToCancelDistance,
    audioRecordingSendOnComplete: prevAudioRecordingSendOnComplete,
    audioRecordingEnabled: prevAsyncMessagesEnabled,
    channel: prevChannel,
    closePollCreationDialog: prevClosePollCreationDialog,
    createPollOptionGap: prevCreatePollOptionGap,
    editing: prevEditing,
    isKeyboardVisible: prevIsKeyboardVisible,
    isOnline: prevIsOnline,
    openPollCreationDialog: prevOpenPollCreationDialog,
    showPollCreationDialog: prevShowPollCreationDialog,
    t: prevT,
    micLocked: prevMicLocked,
    isRecordingStateIdle: prevIsRecordingStateIdle,
    recordingStatus: prevRecordingStatus,
  } = prevProps;
  const {
    additionalTextInputProps: nextAdditionalTextInputProps,
    asyncMessagesLockDistance: nextAsyncMessagesLockDistance,
    asyncMessagesMinimumPressDuration: nextAsyncMessagesMinimumPressDuration,
    asyncMessagesSlideToCancelDistance: nextAsyncMessagesSlideToCancelDistance,
    audioRecordingSendOnComplete: nextAudioRecordingSendOnComplete,
    audioRecordingEnabled: nextAsyncMessagesEnabled,
    channel: nextChannel,
    closePollCreationDialog: nextClosePollCreationDialog,
    createPollOptionGap: nextCreatePollOptionGap,
    editing: nextEditing,
    isKeyboardVisible: nextIsKeyboardVisible,
    isOnline: nextIsOnline,
    openPollCreationDialog: nextOpenPollCreationDialog,
    showPollCreationDialog: nextShowPollCreationDialog,
    t: nextT,
    micLocked: nextMicLocked,
    isRecordingStateIdle: nextIsRecordingStateIdle,
    recordingStatus: nextRecordingStatus,
  } = nextProps;

  const tEqual = prevT === nextT;
  if (!tEqual) {
    return false;
  }

  const pollCreationInputPropsEqual =
    prevOpenPollCreationDialog === nextOpenPollCreationDialog &&
    prevClosePollCreationDialog === nextClosePollCreationDialog &&
    prevCreatePollOptionGap === nextCreatePollOptionGap &&
    prevShowPollCreationDialog === nextShowPollCreationDialog;
  if (!pollCreationInputPropsEqual) {
    return false;
  }

  const additionalTextInputPropsEven =
    prevAdditionalTextInputProps === nextAdditionalTextInputProps;
  if (!additionalTextInputPropsEven) {
    return false;
  }

  const asyncMessagesEnabledEqual = prevAsyncMessagesEnabled === nextAsyncMessagesEnabled;
  if (!asyncMessagesEnabledEqual) {
    return false;
  }

  const channelEqual = prevChannel.cid === nextChannel.cid;
  if (!channelEqual) {
    return false;
  }

  const asyncMessagesLockDistanceEqual =
    prevAsyncMessagesLockDistance === nextAsyncMessagesLockDistance;
  if (!asyncMessagesLockDistanceEqual) {
    return false;
  }

  const asyncMessagesMinimumPressDurationEqual =
    prevAsyncMessagesMinimumPressDuration === nextAsyncMessagesMinimumPressDuration;
  if (!asyncMessagesMinimumPressDurationEqual) {
    return false;
  }

  const asyncMessagesSlideToCancelDistanceEqual =
    prevAsyncMessagesSlideToCancelDistance === nextAsyncMessagesSlideToCancelDistance;
  if (!asyncMessagesSlideToCancelDistanceEqual) {
    return false;
  }

  const audioRecordingSendOnCompleteEqual =
    prevAudioRecordingSendOnComplete === nextAudioRecordingSendOnComplete;
  if (!audioRecordingSendOnCompleteEqual) {
    return false;
  }

  const editingEqual = !!prevEditing === !!nextEditing;
  if (!editingEqual) {
    return false;
  }

  const isKeyboardVisibleEqual = prevIsKeyboardVisible === nextIsKeyboardVisible;
  if (!isKeyboardVisibleEqual) {
    return false;
  }

  const isOnlineEqual = prevIsOnline === nextIsOnline;
  if (!isOnlineEqual) {
    return false;
  }

  const micLockedEqual = prevMicLocked === nextMicLocked;
  if (!micLockedEqual) {
    return false;
  }

  const isRecordingStateIdleEqual = prevIsRecordingStateIdle === nextIsRecordingStateIdle;
  if (!isRecordingStateIdleEqual) {
    return false;
  }

  const recordingStatusEqual = prevRecordingStatus === nextRecordingStatus;
  if (!recordingStatusEqual) {
    return false;
  }

  return true;
};

const MemoizedMessageComposer = React.memo(
  MessageComposerWithContext,
  areEqual,
) as typeof MessageComposerWithContext;

export type MessageComposerProps = Partial<MessageComposerPropsWithContext>;

/** Message composer UI. */
export const MessageComposer = (props: MessageComposerProps) => {
  const isOnline = useSettledWSConnectionHealth();
  const ownCapabilities = useOwnCapabilitiesContext();

  const { channel } = useChannelContext();
  const { capabilitiesKnown } = useStateStore(channel.state, capabilitiesKnownSelector);

  const {
    audioRecorderManager,
    additionalTextInputProps,
    audioRecordingSendOnComplete,
    asyncMessagesLockDistance,
    asyncMessagesMinimumPressDuration,
    asyncMessagesSlideToCancelDistance,
    audioRecordingEnabled,
    closeAttachmentPicker,
    closePollCreationDialog,
    compressImageQuality,
    inputBoxRef,
    messageInputFloating,
    messageInputHeightStore,
    openPollCreationDialog,
    sendMessage,
    showPollCreationDialog,
    uploadNewFile,
  } = useMessageInputContext();
  const { SendMessageDisallowedIndicator } = useComponentsContext();
  const messageComposer = useMessageComposer();
  const editing = !!messageComposer.editedMessage;
  const { clearEditingState } = useMessageComposerAPIContext();
  const isKeyboardVisible = useKeyboardVisibility();

  const { micLocked, isRecordingStateIdle, recordingStatus } = useStateStore(
    audioRecorderManager.state,
    audioRecorderSelector,
  );

  const { t } = useTranslationContext();

  // Without the `sendMessage` capability (such as in a frozen channel) only the disallowed
  // indicator is rendered, unless a message is being edited.
  if (
    capabilitiesKnown &&
    !ownCapabilities.sendMessage &&
    !editing &&
    SendMessageDisallowedIndicator
  ) {
    return <SendMessageDisallowedIndicator />;
  }

  return (
    <MemoizedMessageComposer
      {...{
        audioRecorderManager,
        isRecordingStateIdle,
        recordingStatus,
        micLocked,
        additionalTextInputProps,
        audioRecordingSendOnComplete,
        asyncMessagesLockDistance,
        asyncMessagesMinimumPressDuration,
        asyncMessagesSlideToCancelDistance,
        audioRecordingEnabled,
        channel,
        clearEditingState,
        closeAttachmentPicker,
        closePollCreationDialog,
        compressImageQuality,
        // TODO: probably not needed anymore, please check
        editing,
        inputBoxRef,
        isKeyboardVisible,
        isOnline,
        messageInputFloating,
        messageInputHeightStore,
        openPollCreationDialog,
        sendMessage,
        showPollCreationDialog,
        t,
        uploadNewFile,
      }}
      {...props}
    />
  );
};

MessageComposer.displayName = 'MessageComposer{messageComposer}';
