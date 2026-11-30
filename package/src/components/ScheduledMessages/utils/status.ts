import { isPendingUpload, SCHEDULED_MESSAGE_STATUS } from 'stream-chat';
import type { LocalScheduledMessage } from 'stream-chat';

/** Whether a scheduled message shows as sending: it is still being scheduled, or being sent. */
export const isScheduledMessageSending = ({
  pending,
  status,
}: Pick<LocalScheduledMessage, 'pending' | 'status'>) =>
  !!pending || status === SCHEDULED_MESSAGE_STATUS.Sending;

/** Whether a message still being scheduled waits for its attachments to upload. */
export const isScheduledMessageUploading = ({
  message,
  pending,
}: Pick<LocalScheduledMessage, 'message' | 'pending'>) =>
  !!pending && !!message.attachments?.some(isPendingUpload);

/**
 * Whether a scheduled message can't be acted on: the client's own request for it is in flight, or
 * the server is sending it. One whose request waits in the offline queue can.
 */
export const isScheduledMessageLocked = ({
  requestState,
  status,
}: Pick<LocalScheduledMessage, 'requestState' | 'status'>) =>
  requestState === 'inFlight' ||
  (status === SCHEDULED_MESSAGE_STATUS.Sending && requestState !== 'queued');
