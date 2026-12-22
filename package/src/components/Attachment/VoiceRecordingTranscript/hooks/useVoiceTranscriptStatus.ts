import {
  type Attachment,
  getVoiceTranscriptStatus,
  isVoiceRecordingAttachment,
  type LocalMessage,
  VOICE_TRANSCRIPT_STATUS,
  type VoiceTranscriptStatus,
} from 'stream-chat';

import { useChannelContext } from '../../../../contexts/channelContext/ChannelContext';
import { useOwnCapabilitiesContext } from '../../../../contexts/ownCapabilitiesContext/OwnCapabilitiesContext';
import { MessageStatusTypes } from '../../../../utils/utils';

const TRANSCRIBABLE_MESSAGE_TYPES: Array<LocalMessage['type']> = ['regular', 'reply'];

/** Whether the server holds the message, so a transcript can be requested for it. */
const isTranscribableMessage = (message: LocalMessage) =>
  message.status === MessageStatusTypes.RECEIVED &&
  !message.deleted_at &&
  TRANSCRIBABLE_MESSAGE_TYPES.includes(message.type);

export const useVoiceTranscriptStatus = ({
  attachment,
  message,
}: {
  attachment: Attachment;
  message: LocalMessage | undefined;
}): VoiceTranscriptStatus => {
  const { channel } = useChannelContext();
  const { transcribeVoiceMessage } = useOwnCapabilitiesContext();

  if (!message || !isVoiceRecordingAttachment(attachment)) return VOICE_TRANSCRIPT_STATUS.None;

  return getVoiceTranscriptStatus({
    attachment,
    canRequest:
      channel !== undefined &&
      !channel.data?.disabled &&
      transcribeVoiceMessage &&
      isTranscribableMessage(message),
  });
};
