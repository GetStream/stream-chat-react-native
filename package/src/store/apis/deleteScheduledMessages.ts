import type { DBDeleteScheduledMessagesType } from 'stream-chat';

import { createDeleteQuery } from '../sqlite-utils/createDeleteQuery';
import { SqliteClient } from '../SqliteClient';
import type { PreparedQueries } from '../types';

/** Deletes scheduled messages with their messages. A message no scheduled message owns stays. */
export const deleteScheduledMessages = async ({
  execute = true,
  ids,
}: DBDeleteScheduledMessagesType) => {
  if (!ids.length) return [];

  const questionMarks = Array(ids.length).fill('?').join(',');
  const queries: PreparedQueries[] = [
    createDeleteQuery('scheduledMessages', { id: ids }),
    [`DELETE FROM messages WHERE id in (${questionMarks}) AND scheduledAt IS NOT NULL`, ids],
  ];

  SqliteClient.logger?.('info', 'deleteScheduledMessages', { execute, ids });

  if (execute) {
    await SqliteClient.executeSqlBatch(queries);
  }

  return queries;
};
