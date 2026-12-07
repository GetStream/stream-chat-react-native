import type { LocalMessage } from 'stream-chat';

export const isAudioAttachmentPaddingRemoved = (message: LocalMessage) =>
  !!(message.quoted_message || message.quoted_message_id) &&
  message.attachments?.length === 1 &&
  !message.text?.trim();
