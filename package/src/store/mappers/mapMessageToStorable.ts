import type { LocalMessage, MessageLabel, MessageResponse } from 'stream-chat';

import { mapTimestampToStorable } from './mapTimestampToStorable';

import type { TableRow } from '../types';

export const mapMessageToStorable = (
  message: MessageResponse | LocalMessage,
): TableRow<'messages'> => {
  const {
    attachments,
    cid,
    collection_refs,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    collections,
    created_at,
    deleted_at,
    deleted_for_me,
    id,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    latest_reactions,
    mark_groups,
    message_text_updated_at,
    own_marks,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    own_reactions,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    poll,
    poll_id,
    quoted_message,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    reminder,
    reaction_groups,
    shared_location,
    text,
    type,
    updated_at,
    user,
    ...extraData
  } = message;

  // Resolved collections live in the `collections` table, so a message keeps only its references.
  const storableQuotedMessage = quoted_message
    ? { ...quoted_message, collections: undefined }
    : quoted_message;

  return {
    attachments: JSON.stringify(attachments),
    cid: cid || '',
    collectionRefs: collection_refs?.length ? JSON.stringify(collection_refs) : null,
    createdAt: mapTimestampToStorable(created_at),
    deletedAt: mapTimestampToStorable(deleted_at),
    deletedForMe: deleted_for_me,
    extraData: JSON.stringify({ ...extraData, quoted_message: storableQuotedMessage }),
    id,
    markGroups: JSON.stringify(mark_groups),
    messageTextUpdatedAt: mapTimestampToStorable(message_text_updated_at),
    ownMarks: JSON.stringify(own_marks),
    poll_id: poll_id || '',
    reactionGroups: JSON.stringify(reaction_groups),
    shared_location: JSON.stringify(shared_location),
    text,
    type: type as MessageLabel,
    updatedAt: mapTimestampToStorable(updated_at),
    userId: user?.id,
  };
};
