import type { TimestampNS } from 'stream-chat';

import { SqliteClient } from '../SqliteClient';

/**
 * Deletes the channel's messages created after `after` (from the first one when it is not set) and
 * at or before `upTo`, as a rewind hides them, except those in `keepMessageIds`. Their reactions go
 * with them (`ON DELETE CASCADE`).
 */
export const deleteMessagesForChannelInRange = async ({
  after,
  cid,
  execute = true,
  keepMessageIds,
  upTo,
}: {
  cid: string;
  /** Unix nanoseconds, as the API sends it. */
  after?: TimestampNS | null;
  /** Unix nanoseconds, as the API sends it. */
  upTo: TimestampNS;
  /** Messages kept even inside the range: the unsent ones, which the server never had. */
  keepMessageIds?: string[];
  execute?: boolean;
}) => {
  // `createdAt` holds unix nanoseconds, so the bounds are too and the comparison is numeric.
  const conditions = ['cid = ?'];
  const params: (string | number)[] = [cid];
  if (after != null) {
    conditions.push('createdAt > ?');
    params.push(after);
  }
  conditions.push('createdAt <= ?');
  params.push(upTo);
  if (keepMessageIds?.length) {
    conditions.push(`id NOT IN (${keepMessageIds.map(() => '?').join(', ')})`);
    params.push(...keepMessageIds);
  }
  const query: [string, (string | number)[]] = [
    `DELETE FROM messages WHERE ${conditions.join(' AND ')}`,
    params,
  ];

  SqliteClient.logger?.('info', 'deleteMessagesForChannelInRange', {
    after,
    cid,
    execute,
    keepMessageIds,
    upTo,
  });

  if (execute) {
    await SqliteClient.executeSql.apply(null, query);
  }

  return [query];
};
