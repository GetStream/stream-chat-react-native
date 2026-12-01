import { isPendingUpload, SCHEDULED_MESSAGE_STATUS } from 'stream-chat';
import type { LocalScheduledMessage } from 'stream-chat';

/** Whether a scheduled message shows as sending: it is still being scheduled, or being sent. */
export const isScheduledMessageSending = ({
  localMetadata,
  status,
}: Pick<LocalScheduledMessage, 'localMetadata' | 'status'>) =>
  !!localMetadata?.pending || status === SCHEDULED_MESSAGE_STATUS.Sending;

/** Whether a message still being scheduled waits for its attachments to upload. */
export const isScheduledMessageUploading = ({
  localMetadata,
  message,
}: Pick<LocalScheduledMessage, 'localMetadata' | 'message'>) =>
  !!localMetadata?.pending && !!message.attachments?.some(isPendingUpload);

/**
 * Whether a scheduled message can't be acted on: the client's own request for it is in flight, or
 * the server is sending it. One whose request waits in the offline queue can.
 */
export const isScheduledMessageLocked = ({
  localMetadata,
  status,
}: Pick<LocalScheduledMessage, 'localMetadata' | 'status'>) =>
  localMetadata?.requestState === 'inFlight' ||
  (status === SCHEDULED_MESSAGE_STATUS.Sending && localMetadata?.requestState !== 'queued');
