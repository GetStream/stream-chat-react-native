import type { MessageResponse } from 'stream-chat';

import { mapStorableToPoll } from './mapStorableToPoll';
import { mapStorableToReaction } from './mapStorableToReaction';

import { mapStorableToReminder } from './mapStorableToReminder';
import { mapStorableToRequiredTimestamp, mapStorableToTimestamp } from './mapStorableToTimestamp';
import { mapStorableToUser } from './mapStorableToUser';

import type { TableRow, TableRowJoinedUser } from '../types';

export const mapStorableToMessage = ({
  userId,
  messageRow,
  pollRow,
  reactionRows,
  reminderRow,
}: {
  userId: string;
  messageRow: TableRowJoinedUser<'messages'>;
  pollRow: TableRow<'poll'>;
  reactionRows?: TableRowJoinedUser<'reactions'>[];
  reminderRow?: TableRow<'reminders'>;
}): MessageResponse => {
  const {
    collectionRefs,
    createdAt,
    deletedAt,
    deletedForMe,
    extraData,
    markGroups,
    messageTextUpdatedAt,
    ownMarks,
    poll_id,
    reactionGroups,
    shared_location,
    updatedAt,
    user,
    ...rest
  } = messageRow;
  const latestReactions = reactionRows?.map((reaction) => mapStorableToReaction(reaction)) || [];

  const ownReactions = latestReactions.filter((reaction) => reaction.user?.id === userId);

  return {
    ...rest,
    attachments: messageRow.attachments ? JSON.parse(messageRow.attachments) : [],
    ...(collectionRefs ? { collection_refs: JSON.parse(collectionRefs) } : {}),
    created_at: mapStorableToRequiredTimestamp(createdAt),
    deleted_at: mapStorableToTimestamp(deletedAt),
    deleted_for_me: deletedForMe,
    latest_reactions: latestReactions,
    // Omitted when marks are off for the channel type, as the server does.
    ...(markGroups ? { mark_groups: JSON.parse(markGroups) } : {}),
    message_text_updated_at: mapStorableToTimestamp(messageTextUpdatedAt),
    ...(ownMarks ? { own_marks: JSON.parse(ownMarks) } : {}),
    own_reactions: ownReactions,
    poll_id,
    reaction_groups: reactionGroups ? JSON.parse(reactionGroups) : {},
    shared_location: shared_location ? JSON.parse(shared_location) : null,
    updated_at: mapStorableToRequiredTimestamp(updatedAt),
    user: mapStorableToUser(user),
    ...(pollRow ? { poll: mapStorableToPoll(pollRow) } : {}),
    ...(extraData ? JSON.parse(extraData) : {}),
    ...(reminderRow ? { reminder: mapStorableToReminder(reminderRow) } : {}),
  };
};
