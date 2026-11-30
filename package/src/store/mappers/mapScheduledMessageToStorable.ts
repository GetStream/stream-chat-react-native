import type { MessageLabel, ScheduledMessageResponse } from 'stream-chat';

import { mapTimestampToStorable } from './mapTimestampToStorable';

import type { TableRow } from '../types';

/**
 * Splits a scheduled message into its message, stored in the messages table and marked by
 * `scheduledAt` so no message list reads it, and its scheduling, in the scheduled messages table.
 */
export const mapScheduledMessageToStorable = ({
  channel,
  cid,
  created_at,
  failure_reason,
  id,
  message,
  scheduled_at,
  status,
  updated_at,
  user,
}: ScheduledMessageResponse): {
  message: Partial<TableRow<'messages'>>;
  scheduledMessage: TableRow<'scheduledMessages'>;
} => {
  const { attachments, poll_id, text, type, ...extraData } = message;

  return {
    message: {
      attachments: JSON.stringify(attachments ?? []),
      cid,
      createdAt: mapTimestampToStorable(created_at),
      extraData: JSON.stringify(extraData),
      id,
      poll_id: poll_id ?? '',
      scheduledAt: mapTimestampToStorable(scheduled_at),
      text,
      type: (type ?? 'regular') as MessageLabel,
      updatedAt: mapTimestampToStorable(updated_at),
      userId: user.id,
    },
    scheduledMessage: {
      channel: channel ? JSON.stringify(channel) : undefined,
      cid,
      createdAt: mapTimestampToStorable(created_at),
      failureReason: failure_reason ?? null,
      id,
      status,
      updatedAt: mapTimestampToStorable(updated_at),
      userId: user.id,
    },
  };
};
