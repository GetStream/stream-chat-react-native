import type { ScheduledMessageResponse } from 'stream-chat';

import { mapStorableToRequiredTimestamp } from './mapStorableToTimestamp';
import { mapStorableToUser } from './mapStorableToUser';

import type { TableRow, TableRowJoinedUser } from '../types';

/** Joins a scheduled message's two rows back into the scheduled message. */
export const mapStorableToScheduledMessage = ({
  messageRow,
  scheduledMessageRow,
}: {
  messageRow: TableRowJoinedUser<'messages'>;
  scheduledMessageRow: TableRow<'scheduledMessages'>;
}): ScheduledMessageResponse => {
  const { attachments, extraData, poll_id, scheduledAt, text, type, user, userId } = messageRow;
  const { channel, cid, createdAt, failureReason, id, status, updatedAt } = scheduledMessageRow;

  return {
    cid,
    created_at: mapStorableToRequiredTimestamp(createdAt),
    id,
    message: {
      ...(extraData ? JSON.parse(extraData) : {}),
      attachments: attachments ? JSON.parse(attachments) : [],
      ...(poll_id ? { poll_id } : {}),
      text: text ?? '',
      type,
    },
    scheduled_at: mapStorableToRequiredTimestamp(scheduledAt),
    status,
    updated_at: mapStorableToRequiredTimestamp(updatedAt),
    user: mapStorableToUser(user?.id ? user : { id: userId ?? '' }),
    ...(channel ? { channel: JSON.parse(channel) } : {}),
    ...(failureReason ? { failure_reason: failureReason } : {}),
  };
};
