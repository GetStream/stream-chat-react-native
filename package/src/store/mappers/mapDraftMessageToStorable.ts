import type { DraftMessage, MessageLabel } from 'stream-chat';

import type { TableRow } from '../types';

export const mapDraftMessageToStorable = ({
  draftMessage,
}: {
  draftMessage: DraftMessage;
}): TableRow<'draftMessage'> => {
  const {
    id,
    collection_refs,
    custom,
    text,
    attachments,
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
    type,
  } = draftMessage;

  return {
    attachments: attachments ? JSON.stringify(attachments) : undefined,
    collectionRefs: collection_refs?.length ? JSON.stringify(collection_refs) : null,
    custom: custom ? JSON.stringify(custom) : undefined,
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
    type: type as MessageLabel | undefined,
  };
};
