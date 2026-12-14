import React, { useMemo } from 'react';

import { StyleSheet } from 'react-native';

import {
  type Attachment as AttachmentType,
  getAttachmentPreviewUrl,
  isAudioAttachment,
  isFileAttachment,
  isImageAttachment,
  isLocalUploadAttachment,
  isVideoAttachment,
  isVoiceRecordingAttachment,
  resolveAttachmentFullByteSize,
  VOICE_TRANSCRIPT_STATUS,
} from 'stream-chat';

import type { AudioAttachmentProps } from './Audio/AudioAttachment';
import { getAudioAttachmentBackgroundColor } from './utils/getAudioAttachmentBackgroundColor';
import { isAudioAttachmentPaddingRemoved } from './utils/isAudioAttachmentPaddingRemoved';
import { useVoiceTranscriptStatus } from './VoiceRecordingTranscript/hooks/useVoiceTranscriptStatus';
import { isVoiceTranscriptEqual } from './VoiceRecordingTranscript/utils';

import { AttachmentFileUploadProgressIndicator } from '../../components/Attachment/AttachmentFileUploadProgressIndicator';

import { useTheme } from '../../contexts';
import { useComponentsContext } from '../../contexts/componentsContext/ComponentsContext';
import type { MessageContextValue } from '../../contexts/messageContext/MessageContext';
import { useMessageContext } from '../../contexts/messageContext/MessageContext';
import type { MessagesContextValue } from '../../contexts/messagesContext/MessagesContext';
import { useMessagesContext } from '../../contexts/messagesContext/MessagesContext';
import { usePendingAttachmentUpload } from '../../hooks/usePendingAttachmentUpload';
import { isSoundPackageAvailable, isVideoPlayerAvailable } from '../../native';

import { primitives } from '../../theme';
import { FileTypes } from '../../types/types';
import { isLocalUrl } from '../../utils/utils';

export type ActionHandler = (name: string, value: string) => void;

export type AttachmentPropsWithContext = Pick<
  MessagesContextValue,
  'isAttachmentEqual' | 'myMessageTheme' | 'urlPreviewType'
> &
  Pick<MessageContextValue, 'message'> & {
    /** The attachment to render. */
    attachment: AttachmentType;
    /** The index of the attachment in the message. */
    index?: number;
  };

const AttachmentWithContext = (props: AttachmentPropsWithContext) => {
  const { attachment, index, urlPreviewType } = props;
  const {
    AudioAttachment,
    FileAttachment,
    Gallery,
    Giphy,
    UrlPreview,
    URLPreviewCompact,
    UnsupportedAttachment,
  } = useComponentsContext();

  if (attachment.type === FileTypes.Giphy || attachment.type === FileTypes.Imgur) {
    return <Giphy attachment={attachment} />;
  }

  if (attachment.og_scrape_url || attachment.title_link) {
    if (urlPreviewType === 'compact') {
      return <URLPreviewCompact attachment={attachment} />;
    }
    return <UrlPreview attachment={attachment} />;
  }

  if (isImageAttachment(attachment)) {
    return <Gallery images={[attachment]} />;
  }

  // URL previews (`og_scrape_url`) whose media is a video are excluded.
  if (isVideoAttachment(attachment) && !attachment.og_scrape_url) {
    return isVideoPlayerAvailable() ? (
      <Gallery videos={[attachment]} />
    ) : (
      <FileAttachment attachment={attachment} />
    );
  }

  if (isAudioAttachment(attachment) || isVoiceRecordingAttachment(attachment)) {
    if (isSoundPackageAvailable()) {
      return (
        <MessageAudioAttachment
          AudioAttachment={AudioAttachment}
          attachment={attachment}
          index={index}
        />
      );
    }
    return <FileAttachment attachment={attachment} />;
  }

  if (isFileAttachment(attachment)) {
    return <FileAttachment attachment={attachment} />;
  }

  return <UnsupportedAttachment attachment={attachment} />;
};

const areEqual = (prevProps: AttachmentPropsWithContext, nextProps: AttachmentPropsWithContext) => {
  const {
    attachment: prevAttachment,
    isAttachmentEqual,
    myMessageTheme: prevMyMessageTheme,
  } = prevProps;
  const { attachment: nextAttachment, myMessageTheme: nextMyMessageTheme } = nextProps;

  const attachmentEqual =
    prevAttachment.actions?.length === nextAttachment.actions?.length &&
    prevAttachment.image_url === nextAttachment.image_url &&
    prevAttachment.thumb_url === nextAttachment.thumb_url &&
    prevAttachment.type === nextAttachment.type &&
    isVoiceTranscriptEqual(prevAttachment, nextAttachment) &&
    getAttachmentPreviewUrl(prevAttachment, prevAttachment.asset_url, prevAttachment.image_url) ===
      getAttachmentPreviewUrl(nextAttachment, nextAttachment.asset_url, nextAttachment.image_url);
  if (!attachmentEqual) {
    return false;
  }

  if (isAttachmentEqual) {
    return isAttachmentEqual(prevAttachment, nextAttachment);
  }

  const messageThemeEqual =
    JSON.stringify(prevMyMessageTheme) === JSON.stringify(nextMyMessageTheme);
  if (!messageThemeEqual) {
    return false;
  }

  return true;
};

const MemoizedAttachment = React.memo(
  AttachmentWithContext,
  areEqual,
) as typeof AttachmentWithContext;

export type AttachmentProps = Partial<AttachmentPropsWithContext>;

/** Renders a single message attachment according to its type. */
export const Attachment = (props: AttachmentProps) => {
  const { attachment } = props;

  const { isAttachmentEqual, myMessageTheme, urlPreviewType } = useMessagesContext();

  const { message } = useMessageContext();

  if (!attachment) {
    return null;
  }

  return (
    <MemoizedAttachment
      {...{
        attachment,
        isAttachmentEqual,
        message,
        myMessageTheme,
        urlPreviewType,
      }}
    />
  );
};

type MessageAudioAttachmentProps = {
  AudioAttachment: React.ComponentType<AudioAttachmentProps>;
  attachment: AttachmentType;
  index?: number;
};

const MessageAudioAttachment = ({
  AudioAttachment: AudioAttachmentComponent,
  attachment,
  index,
}: MessageAudioAttachmentProps) => {
  const { VoiceRecordingTranscript } = useComponentsContext();
  const { isMyMessage, message, messageHasOnlySingleAttachment } = useMessageContext();
  const transcriptStatus = useVoiceTranscriptStatus({ attachment, message });
  const hasTranscript = transcriptStatus !== VOICE_TRANSCRIPT_STATUS.None;
  const { audioAttachmentStyles, transcriptBackgroundColor } = useAudioAttachmentStyles({
    isMyMessage,
    message,
    messageHasOnlySingleAttachment,
  });
  const localId = isLocalUploadAttachment(attachment) ? attachment.localMetadata.id : undefined;
  const sourceUrl = getAttachmentPreviewUrl(attachment, attachment.asset_url, attachment.image_url);
  const shouldTrackPendingUpload = !!localId && isLocalUrl(sourceUrl);
  const pendingUpload = usePendingAttachmentUpload(shouldTrackPendingUpload ? localId : undefined);
  const indicator = pendingUpload.isUploading ? (
    <AttachmentFileUploadProgressIndicator
      localId={localId}
      sourceUrl={sourceUrl}
      totalBytes={resolveAttachmentFullByteSize(attachment)}
    />
  ) : undefined;

  const audioItemType = isVoiceRecordingAttachment(attachment) ? 'voiceRecording' : 'audio';
  const item = { ...attachment, id: index?.toString() ?? '', type: audioItemType } as const;

  const player = (
    <AudioAttachmentComponent
      indicator={indicator}
      item={item}
      message={message}
      showSpeedSettings={true}
      showTitle={false}
      styles={audioAttachmentStyles}
    />
  );

  if (!message || !hasTranscript) return player;

  return (
    <>
      {player}
      <VoiceRecordingTranscript
        attachment={attachment}
        backgroundColor={transcriptBackgroundColor}
        isMyMessage={isMyMessage}
        message={message}
        status={transcriptStatus}
      />
    </>
  );
};

const useAudioAttachmentStyles = ({
  isMyMessage,
  message,
  messageHasOnlySingleAttachment,
}: Pick<MessageContextValue, 'isMyMessage' | 'message' | 'messageHasOnlySingleAttachment'>) => {
  const {
    theme: { semantics },
  } = useTheme();

  const shouldRemoveAudioAttachmentPadding = isAudioAttachmentPaddingRemoved(message);
  const backgroundColor = getAudioAttachmentBackgroundColor({
    isMyMessage,
    message,
    messageHasOnlySingleAttachment,
    semantics,
  });

  return useMemo(() => {
    const audioAttachmentStyles = StyleSheet.create({
      container: {
        paddingVertical: shouldRemoveAudioAttachmentPadding
          ? primitives.spacingXxs
          : primitives.spacingXs,
        paddingLeft: shouldRemoveAudioAttachmentPadding ? 0 : primitives.spacingXs,
        paddingRight: shouldRemoveAudioAttachmentPadding
          ? primitives.spacingXxs
          : primitives.spacingSm,
        borderWidth: 0,
        backgroundColor,
      },
      playPauseButton: {
        borderColor: isMyMessage
          ? semantics.chatBorderOnChatOutgoing
          : semantics.chatBorderOnChatIncoming,
      },
      speedSettingsButton: {
        borderColor: isMyMessage
          ? semantics.chatBorderOnChatOutgoing
          : semantics.chatBorderOnChatIncoming,
      },
      durationText: {
        color: isMyMessage ? semantics.chatTextOutgoing : semantics.chatTextIncoming,
        fontWeight: primitives.typographyFontWeightSemiBold,
      },
      leftContainer: {
        paddingVertical: shouldRemoveAudioAttachmentPadding ? 0 : primitives.spacingXxs,
        paddingHorizontal: primitives.spacingXxs,
      },
    });
    const transcriptBackgroundColor =
      backgroundColor === 'transparent'
        ? isMyMessage
          ? semantics.messageBubbleBgOutgoing
          : semantics.messageBubbleBgIncoming
        : backgroundColor;
    return {
      audioAttachmentStyles,
      transcriptBackgroundColor,
    };
  }, [backgroundColor, shouldRemoveAudioAttachmentPadding, isMyMessage, semantics]);
};
