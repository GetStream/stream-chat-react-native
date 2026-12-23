import type { ScheduledMessageResponse } from 'stream-chat';

import { mapTimestampToStorable } from './mapTimestampToStorable';

import type { TableRow } from '../types';

/**
 * Splits a scheduled message into its message, for the scheduled message content table, and its
 * scheduling, for the scheduled messages table. The message's fields without a column of their own
 * go to `extraData`, so a field added to the message later is stored too.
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
  content: TableRow<'scheduledMessageContent'>;
  scheduledMessage: TableRow<'scheduledMessages'>;
} => {
  const {
    attachments,
    collection_refs,
    custom,
    mentioned_channel,
    mentioned_group_ids,
    mentioned_here,
    mentioned_roles,
    mentioned_users,
    parent_id,
    poll_id,
    quoted_message_id,
    show_in_channel,
    silent,
    text,
    type,
    ...extraData
  } = message;

  return {
    content: {
      attachments: attachments ? JSON.stringify(attachments) : undefined,
      collectionRefs: collection_refs?.length ? JSON.stringify(collection_refs) : null,
      custom: custom ? JSON.stringify(custom) : undefined,
      extraData: Object.keys(extraData).length ? JSON.stringify(extraData) : undefined,
      id,
      mentionedChannel: mentioned_channel,
      mentionedGroupIds: mentioned_group_ids ? JSON.stringify(mentioned_group_ids) : undefined,
      mentionedHere: mentioned_here,
      mentionedRoles: mentioned_roles ? JSON.stringify(mentioned_roles) : undefined,
      mentionedUsers: mentioned_users ? JSON.stringify(mentioned_users) : undefined,
      parentId: parent_id,
      poll_id,
      quotedMessageId: quoted_message_id,
      showInChannel: show_in_channel,
      silent,
      text,
      type,
    },
    scheduledMessage: {
      channel: channel ? JSON.stringify(channel) : undefined,
      cid,
      createdAt: mapTimestampToStorable(created_at),
      failureReason: failure_reason ?? null,
      id,
      scheduledAt: mapTimestampToStorable(scheduled_at),
      status,
      updatedAt: mapTimestampToStorable(updated_at),
      userId: user.id,
    },
  };
};
