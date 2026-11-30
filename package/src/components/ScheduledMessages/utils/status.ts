import { isPendingUpload, SCHEDULED_MESSAGE_STATUS } from 'stream-chat';
import type { LocalScheduledMessage } from 'stream-chat';

/**
 * Whether a scheduled message is being sent, or is still being scheduled. Neither can be acted on
 * until the request in flight settles.
 */
export const isScheduledMessageInFlight = ({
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
