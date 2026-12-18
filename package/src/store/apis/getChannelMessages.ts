import type { MessageResponse } from 'stream-chat';

import { selectCollectionsForRefs } from './queries/selectCollectionsForRefs';
import { selectMessagesForChannels } from './queries/selectMessagesForChannels';

import { selectReactionsForMessages } from './queries/selectReactionsForMessages';

import {
  collectionRefsOfMessage,
  mapStorableToCollections,
} from '../mappers/mapStorableToCollections';
import { mapStorableToMessage } from '../mappers/mapStorableToMessage';
import { createSelectQuery } from '../sqlite-utils/createSelectQuery';
import { SqliteClient } from '../SqliteClient';
import type { TableRow, TableRowJoinedUser } from '../types';

export const getChannelMessages = async ({
  channelIds,
  userId,
  messageLimit,
}: {
  channelIds: string[];
  userId: string;
  messageLimit?: number;
}) => {
  SqliteClient.logger?.('info', 'getChannelMessages', {
    channelIds,
    userId,
    messageLimit,
  });
  const messageRows = await selectMessagesForChannels(channelIds, messageLimit);
  const messageIds = messageRows.map(({ id }) => id);

  const reactionRows = await selectReactionsForMessages(messageIds, null);
  const messageIdVsReactions: Record<string, TableRowJoinedUser<'reactions'>[]> = {};
  reactionRows.forEach((reaction) => {
    if (!messageIdVsReactions[reaction.messageId]) {
      messageIdVsReactions[reaction.messageId] = [];
    }
    messageIdVsReactions[reaction.messageId].push(reaction);
  });

  const messageIdsVsPolls: Record<string, TableRow<'poll'>> = {};
  const pollsById: Record<string, TableRow<'poll'>> = {};
  const messagesWithPolls = messageRows.filter((message) => !!message.poll_id);
  const polls = (await SqliteClient.executeSql.apply(
    null,
    createSelectQuery('poll', ['*'], {
      id: messagesWithPolls.map((message) => message.poll_id),
    }),
  )) as unknown as TableRow<'poll'>[];
  polls.forEach((poll) => {
    pollsById[poll.id] = poll;
  });
  messagesWithPolls.forEach((message) => {
    messageIdsVsPolls[message.poll_id] = pollsById[message.poll_id];
  });

  const messageIdsVsReminders: Record<string, TableRow<'reminders'>> = {};
  const reminders = (await SqliteClient.executeSql.apply(
    null,
    createSelectQuery('reminders', ['*'], {
      messageId: messageIds,
    }),
  )) as unknown as TableRow<'reminders'>[];
  reminders.forEach((reminder) => {
    messageIdsVsReminders[reminder.messageId] = reminder;
  });

  const messagesWithSharedLocations = messageRows.filter((message) => !!message.shared_location);
  const messageIdsVsLocations: Record<string, TableRow<'locations'>> = {};
  const sharedLocationRows = (await SqliteClient.executeSql.apply(
    null,
    createSelectQuery('locations', ['*'], {
      messageId: messagesWithSharedLocations.map((message) => message.id),
    }),
  )) as unknown as TableRow<'locations'>[];

  sharedLocationRows.forEach((location) => {
    messageIdsVsLocations[location.messageId] = location;
  });

  const messages = messageRows.map((m) =>
    mapStorableToMessage({
      userId,
      messageRow: m,
      pollRow: messageIdsVsPolls[m.poll_id],
      reactionRows: messageIdVsReactions[m.id],
      reminderRow: messageIdsVsReminders[m.id],
    }),
  );

  const collectionsByRef = await selectCollectionsForRefs(
    messages.flatMap((message) => collectionRefsOfMessage(message)),
  );

  const cidVsMessages: Record<string, MessageResponse[]> = {};
  messages.forEach((message, index) => {
    const { cid } = messageRows[index];
    if (!cidVsMessages[cid]) {
      cidVsMessages[cid] = [];
    }

    cidVsMessages[cid].push(mapStorableToCollections(message, collectionsByRef));
  });

  return cidVsMessages;
};
