import type { ReadStateResponse } from 'stream-chat';

import { mapStorableToRequiredTimestamp, mapStorableToTimestamp } from './mapStorableToTimestamp';
import { mapStorableToUser } from './mapStorableToUser';

import type { TableRowJoinedUser } from '../types';

export const mapStorableToRead = (row: TableRowJoinedUser<'reads'>): ReadStateResponse => {
  const {
    lastRead,
    unreadMessages,
    user,
    lastReadMessageId,
    lastDeliveredAt,
    lastDeliveredMessageId,
    softUnread,
  } = row;

  return {
    last_delivered_at: mapStorableToTimestamp(lastDeliveredAt),
    last_delivered_message_id: lastDeliveredMessageId,
    last_read: mapStorableToRequiredTimestamp(lastRead),
    last_read_message_id: lastReadMessageId,
    // SQLite stores booleans as 0 and 1.
    soft_unread: Boolean(softUnread),
    unread_messages: unreadMessages ?? 0,
    user: mapStorableToUser(user),
  };
};
