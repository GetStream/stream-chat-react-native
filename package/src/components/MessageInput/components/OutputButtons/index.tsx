import React, { useCallback } from 'react';

import Animated from 'react-native-reanimated';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { MessageComposerState, TextComposerState } from 'stream-chat';

import { EditButton } from './EditButton';

import type { ChannelContextValue } from '../../../../contexts';
import {
  useChannelContext,
  useMessageComposerHasSendableData,
  useTheme,
} from '../../../../contexts';
import { useComponentsContext } from '../../../../contexts/componentsContext/ComponentsContext';
import { useHasAttachments } from '../../../../contexts/messageInputContext/hooks/useHasAttachments';
import { useMessageComposer } from '../../../../contexts/messageInputContext/hooks/useMessageComposer';
import type { MessageInputContextValue } from '../../../../contexts/messageInputContext/MessageInputContext';
import { useMessageInputContext } from '../../../../contexts/messageInputContext/MessageInputContext';
import { transitions } from '../../../../utils/animations/transitions';
import { AIStates, useAIState } from '../../../AITypingIndicatorView';
import { useSettledWSConnectionHealth } from '../../../Chat/hooks/useWSConnectionState';
import { useEditedScheduledMessage } from '../../../ScheduledMessages/hooks/useEditedScheduledMessage';
import { ScheduledMessageSaveButton } from '../../../ScheduledMessages/ScheduledMessageSaveButton';
import { useIsCooldownActive } from '../../hooks/useIsCooldownActive';

export type OutputButtonsProps = Partial<OutputButtonsWithContextProps>;

export type OutputButtonsWithContextProps = { isOnline: boolean } & Pick<
  ChannelContextValue,
  'channel'
> &
  Pick<
    MessageInputContextValue,
    | 'asyncMessagesMinimumPressDuration'
    | 'asyncMessagesSlideToCancelDistance'
    | 'asyncMessagesLockDistance'
    | 'audioRecordingSendOnComplete'
    | 'audioRecordingEnabled'
  > & {
    cooldownIsActive: boolean;
    hasAttachments: boolean;
  };

const textComposerStateSelector = (state: TextComposerState) => ({
  command: state.command,
  textIsEmpty: !state.text,
});

const messageComposerStateSelector = (state: MessageComposerState) => ({
  hasCollectionRefs: !!state.collectionRefs.length,
});

export const OutputButtonsWithContext = (props: OutputButtonsWithContextProps) => {
  const { audioRecordingEnabled, channel, cooldownIsActive, isOnline, hasAttachments } = props;
  const { CooldownTimer, SendButton, StartAudioRecordingButton, StopMessageStreamingButton } =
    useComponentsContext();
  const {
    theme: {
      messageComposer: {
        audioRecordingButtonContainer,
        cooldownButtonContainer,
        editButtonContainer,
        sendButtonContainer,
      },
    },
  } = useTheme();

  const messageComposer = useMessageComposer();
  const { editedScheduledMessage } = useEditedScheduledMessage();
  const editing = !!messageComposer.editedMessage || !!editedScheduledMessage;
  const { textComposer } = messageComposer;
  const { command, textIsEmpty } = useStateStore(textComposer.state, textComposerStateSelector);
  const { hasCollectionRefs } = useStateStore(messageComposer.state, messageComposerStateSelector);
  const hasSendableData = useMessageComposerHasSendableData();

  const { aiState } = useAIState(channel);
  const stopGenerating = useCallback(() => channel?.stopAIResponse(), [channel]);
  const shouldDisplayStopAIGeneration =
    [AIStates.Thinking, AIStates.Generating].some((state) => state === aiState) &&
    !!StopMessageStreamingButton;

  if (shouldDisplayStopAIGeneration) {
    return <StopMessageStreamingButton onPress={stopGenerating} />;
  } else if (editing || command) {
    return (
      <Animated.View
        entering={transitions.zoomIn200}
        exiting={transitions.zoomOut200}
        key='edit-button'
        style={editButtonContainer}
      >
        {editedScheduledMessage ? (
          <ScheduledMessageSaveButton />
        ) : (
          <EditButton disabled={messageComposer.compositionIsEmpty} />
        )}
      </Animated.View>
    );
  } else if (cooldownIsActive) {
    return (
      <Animated.View
        entering={transitions.zoomIn200}
        exiting={transitions.zoomOut200}
        key='cooldown-timer'
        style={cooldownButtonContainer}
      >
        <CooldownTimer />
      </Animated.View>
    );
  } else if (audioRecordingEnabled && textIsEmpty && !hasAttachments && !hasCollectionRefs) {
    return (
      <Animated.View
        entering={transitions.zoomIn200}
        exiting={transitions.zoomOut200}
        key='audio-recording-button'
        style={audioRecordingButtonContainer}
      >
        <StartAudioRecordingButton />
      </Animated.View>
    );
  } else {
    return (
      <Animated.View
        entering={transitions.zoomIn200}
        exiting={transitions.zoomOut200}
        key='send-button'
        style={sendButtonContainer}
      >
        <SendButton disabled={!hasSendableData || (!!command && !isOnline)} />
      </Animated.View>
    );
  }
};

const areEqual = (
  prevProps: OutputButtonsWithContextProps,
  nextProps: OutputButtonsWithContextProps,
) => {
  const {
    channel: prevChannel,
    cooldownIsActive: prevCooldownIsActive,
    hasAttachments: prevHasAttachments,
  } = prevProps;

  const {
    channel: nextChannel,
    cooldownIsActive: nextCooldownIsActive,
    hasAttachments: nextHasAttachments,
  } = nextProps;

  if (prevChannel?.cid !== nextChannel?.cid) {
    return false;
  }

  const cooldownIsActiveEqual = prevCooldownIsActive === nextCooldownIsActive;
  if (!cooldownIsActiveEqual) {
    return false;
  }

  const hasAttachmentsEqual = prevHasAttachments === nextHasAttachments;
  if (!hasAttachmentsEqual) {
    return false;
  }

  return true;
};

const MemoizedOutputButtonsWithContext = React.memo(
  OutputButtonsWithContext,
  areEqual,
) as typeof OutputButtonsWithContext;

export const OutputButtons = (props: OutputButtonsProps) => {
  // The socket, not the device network: a command round-trips through the server.
  const isOnline = useSettledWSConnectionHealth();
  const { channel } = useChannelContext();
  const {
    audioRecordingEnabled,
    asyncMessagesMinimumPressDuration,
    asyncMessagesSlideToCancelDistance,
    asyncMessagesLockDistance,
    audioRecordingSendOnComplete,
  } = useMessageInputContext();
  const cooldownIsActive = useIsCooldownActive();
  const hasAttachments = useHasAttachments();

  return (
    <MemoizedOutputButtonsWithContext
      {...{
        asyncMessagesLockDistance,
        asyncMessagesMinimumPressDuration,
        audioRecordingSendOnComplete,
        asyncMessagesSlideToCancelDistance,
        audioRecordingEnabled,
        channel,
        cooldownIsActive,
        isOnline,
        hasAttachments,
      }}
      {...props}
    />
  );
};
