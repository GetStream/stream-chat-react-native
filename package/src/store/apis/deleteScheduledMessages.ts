import type { DBDeleteScheduledMessagesType } from 'stream-chat';

import { createDeleteQuery } from '../sqlite-utils/createDeleteQuery';
import { SqliteClient } from '../SqliteClient';
import type { PreparedQueries } from '../types';

/** Deletes scheduled messages with their content. */
export const deleteScheduledMessages = async ({
  execute = true,
  ids,
}: DBDeleteScheduledMessagesType) => {
  if (!ids.length) return [];

  const queries: PreparedQueries[] = [
    createDeleteQuery('scheduledMessages', { id: ids }),
    createDeleteQuery('scheduledMessageContent', { id: ids }),
  ];

  SqliteClient.logger?.('info', 'deleteScheduledMessages', { execute, ids });

  if (execute) {
    await SqliteClient.executeSqlBatch(queries);
  }

  return queries;
};
