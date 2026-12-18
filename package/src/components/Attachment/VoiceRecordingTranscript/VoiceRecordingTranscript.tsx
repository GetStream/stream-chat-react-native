import React, { useState } from 'react';
import type { ColorValue } from 'react-native';

import {
  type Attachment,
  isVoiceRecordingAttachment,
  type LocalMessage,
  VOICE_TRANSCRIPT_STATUS,
  type VoiceTranscriptStatus,
} from 'stream-chat';

import { useChannelContext } from '../../../contexts/channelContext/ChannelContext';
import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { useStableCallback } from '../../../hooks/useStableCallback';

export type VoiceRecordingTranscriptProps = {
  attachment: Attachment;
  /** The colour behind the transcript. The "Transcribing…" shimmer sweeps in it, so it shows only over the text. */
  backgroundColor: ColorValue;
  isMyMessage: boolean;
  message: LocalMessage;
  status: VoiceTranscriptStatus;
};

export const VoiceRecordingTranscript = ({
  attachment,
  backgroundColor,
  isMyMessage,
  message,
  status,
}: VoiceRecordingTranscriptProps) => {
  const { channel } = useChannelContext();
  const {
    VoiceRecordingTranscribeButton,
    VoiceRecordingTranscriptPending,
    VoiceRecordingTranscriptStatus,
    VoiceRecordingTranscriptText,
  } = useComponentsContext();

  // Keyed by message: FlashList reuses this component for other messages.
  const [requestedMessageId, setRequestedMessageId] = useState<string>();
  const isRequested = requestedMessageId === message.id;

  const transcribe = useStableCallback(async () => {
    const { id } = message;
    setRequestedMessageId(id);
    const response = await channel.transcribeMessage({ id });
    // a started request returns every recording with a transcript, so anything else can be made again
    const isStarted = response?.message.attachments?.every(
      (item) => !isVoiceRecordingAttachment(item) || item.voice_transcript,
    );
    if (!isStarted) {
      setRequestedMessageId((current) => (current === id ? undefined : current));
    }
  });

  if (status === VOICE_TRANSCRIPT_STATUS.None) return null;

  if (status === VOICE_TRANSCRIPT_STATUS.Requestable && !isRequested) {
    return <VoiceRecordingTranscribeButton onPress={transcribe} />;
  }

  // a request made here shows as pending until the server's own status arrives
  if (
    status === VOICE_TRANSCRIPT_STATUS.Pending ||
    status === VOICE_TRANSCRIPT_STATUS.Requestable
  ) {
    return (
      <VoiceRecordingTranscriptPending
        backgroundColor={backgroundColor}
        isMyMessage={isMyMessage}
      />
    );
  }

  if (
    status === VOICE_TRANSCRIPT_STATUS.Unavailable ||
    status === VOICE_TRANSCRIPT_STATUS.NoSpeech
  ) {
    return <VoiceRecordingTranscriptStatus status={status} />;
  }

  return (
    <VoiceRecordingTranscriptText
      attachment={attachment}
      isMyMessage={isMyMessage}
      message={message}
    />
  );
};
