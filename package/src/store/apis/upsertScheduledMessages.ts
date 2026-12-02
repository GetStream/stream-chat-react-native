import type { DBUpsertScheduledMessagesType } from 'stream-chat';

import { mapScheduledMessageToStorable } from '../mappers/mapScheduledMessageToStorable';
import { mapUserToStorable } from '../mappers/mapUserToStorable';
import { createUpsertQuery } from '../sqlite-utils/createUpsertQuery';
import { SqliteClient } from '../SqliteClient';
import type { PreparedQueries } from '../types';

/**
 * Stores scheduled messages: each one's message in the scheduled message content table, and its
 * scheduling, with the summary of its channel, in the scheduled messages table. Neither needs the
 * channel, so a scheduled message is stored whether or not its channel is.
 */
export const upsertScheduledMessages = async ({
  execute = true,
  scheduledMessages,
}: DBUpsertScheduledMessagesType) => {
  const queries: PreparedQueries[] = [];

  for (const scheduledMessage of scheduledMessages) {
    const { content, scheduledMessage: scheduling } =
      mapScheduledMessageToStorable(scheduledMessage);
    queries.push(createUpsertQuery('users', mapUserToStorable(scheduledMessage.user)));
    queries.push(createUpsertQuery('scheduledMessageContent', content));
    queries.push(createUpsertQuery('scheduledMessages', scheduling));
  }

  SqliteClient.logger?.('info', 'upsertScheduledMessages', {
    execute,
    ids: scheduledMessages.map(({ id }) => id),
  });

  if (execute && queries.length) {
    await SqliteClient.executeSqlBatch(queries);
  }

  return queries;
};
