import type { DBUpsertScheduledMessagesType } from 'stream-chat';

import { mapScheduledMessageToStorable } from '../mappers/mapScheduledMessageToStorable';
import { mapUserToStorable } from '../mappers/mapUserToStorable';
import { createUpsertQuery } from '../sqlite-utils/createUpsertQuery';
import { createUpsertQueryIfParentExists } from '../sqlite-utils/createUpsertQueryIfParentExists';
import { SqliteClient } from '../SqliteClient';
import type { PreparedQueries } from '../types';

/**
 * Stores scheduled messages: each one's message in the messages table, marked by `scheduledAt`, and
 * its scheduling in the scheduled messages table. One whose channel is not stored is skipped, as
 * its message would violate the channel foreign key and abort the whole batch.
 */
export const upsertScheduledMessages = async ({
  execute = true,
  scheduledMessages,
}: DBUpsertScheduledMessagesType) => {
  const queries: PreparedQueries[] = [];

  for (const scheduledMessage of scheduledMessages) {
    const storable = mapScheduledMessageToStorable(scheduledMessage);
    queries.push(createUpsertQuery('users', mapUserToStorable(scheduledMessage.user)));
    queries.push(
      createUpsertQueryIfParentExists('messages', storable.message, {
        column: 'cid',
        table: 'channels',
        value: scheduledMessage.cid,
      }),
    );
    queries.push(
      createUpsertQueryIfParentExists('scheduledMessages', storable.scheduledMessage, {
        column: 'id',
        table: 'messages',
        value: scheduledMessage.id,
      }),
    );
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
