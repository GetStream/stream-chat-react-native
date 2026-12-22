import type { ScheduledMessageContentResponse, ScheduledMessageResponse } from 'stream-chat';

import { mapStorableToRequiredTimestamp } from './mapStorableToTimestamp';
import { mapStorableToUser } from './mapStorableToUser';

import type { TableRow, TableRowJoinedUser } from '../types';

/** The message of a scheduled message from its content row, with `extraData` spread back in. */
const mapStorableToScheduledMessageContent = ({
  attachments,
  collectionRefs,
  custom,
  extraData,
  mentionedChannel,
  mentionedGroupIds,
  mentionedHere,
  mentionedRoles,
  mentionedUsers,
  parentId,
  poll_id,
  quotedMessageId,
  showInChannel,
  silent,
  text,
  type,
}: TableRow<'scheduledMessageContent'>): ScheduledMessageContentResponse => ({
  ...(extraData ? JSON.parse(extraData) : {}),
  ...(attachments ? { attachments: JSON.parse(attachments) } : {}),
  ...(collectionRefs ? { collection_refs: JSON.parse(collectionRefs) } : {}),
  custom: custom ? JSON.parse(custom) : {},
  ...(mentionedChannel ? { mentioned_channel: true } : {}),
  ...(mentionedGroupIds ? { mentioned_group_ids: JSON.parse(mentionedGroupIds) } : {}),
  ...(mentionedHere ? { mentioned_here: true } : {}),
  ...(mentionedRoles ? { mentioned_roles: JSON.parse(mentionedRoles) } : {}),
  ...(mentionedUsers ? { mentioned_users: JSON.parse(mentionedUsers) } : {}),
  ...(parentId ? { parent_id: parentId } : {}),
  ...(poll_id ? { poll_id } : {}),
  ...(quotedMessageId ? { quoted_message_id: quotedMessageId } : {}),
  ...(showInChannel ? { show_in_channel: true } : {}),
  ...(silent ? { silent: true } : {}),
  text: text ?? '',
  ...(type ? { type } : {}),
});

/** Joins a scheduled message's scheduling row, its content row and its user back together. */
export const mapStorableToScheduledMessage = ({
  channel,
  cid,
  content,
  createdAt,
  failureReason,
  id,
  scheduledAt,
  status,
  updatedAt,
  user,
  userId,
}: TableRowJoinedUser<'scheduledMessages'> & {
  content: TableRow<'scheduledMessageContent'>;
}): ScheduledMessageResponse => ({
  cid,
  created_at: mapStorableToRequiredTimestamp(createdAt),
  id,
  message: mapStorableToScheduledMessageContent(content),
  scheduled_at: mapStorableToRequiredTimestamp(scheduledAt),
  status,
  updated_at: mapStorableToRequiredTimestamp(updatedAt),
  user: mapStorableToUser(user?.id ? user : { id: userId ?? '' }),
  ...(channel ? { channel: JSON.parse(channel) } : {}),
  ...(failureReason ? { failure_reason: failureReason } : {}),
});
