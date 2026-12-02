import type { TimestampNS } from 'stream-chat';

import { SqliteClient } from '../SqliteClient';

/**
 * Deletes the channel's messages created after `after` (from the first one when it is not set) and
 * at or before `upTo`, as a rewind hides them. Their reactions go with them (`ON DELETE CASCADE`).
 */
export const deleteMessagesForChannelInRange = async ({
  after,
  cid,
  execute = true,
  upTo,
}: {
  cid: string;
  /** Unix nanoseconds, as the API sends it. */
  after?: TimestampNS | null;
  /** Unix nanoseconds, as the API sends it. */
  upTo: TimestampNS;
  execute?: boolean;
}) => {
  // `createdAt` holds unix nanoseconds, so the bounds are too and the comparison is numeric.
  const query: [string, (string | number)[]] =
    after == null
      ? [`DELETE FROM messages WHERE cid = ? AND createdAt <= ?`, [cid, upTo]]
      : [
          `DELETE FROM messages WHERE cid = ? AND createdAt > ? AND createdAt <= ?`,
          [cid, after, upTo],
        ];

  SqliteClient.logger?.('info', 'deleteMessagesForChannelInRange', {
    after,
    cid,
    execute,
    upTo,
  });

  if (execute) {
    await SqliteClient.executeSql.apply(null, query);
  }

  return [query];
};
