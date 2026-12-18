import type { TimestampNS } from 'stream-chat';

import { SqliteClient } from '../SqliteClient';

/**
 * Deletes the channel's messages created in its hidden ranges, as a rewind hides them, except those
 * in `keepMessageIds`. Their reactions go with them (`ON DELETE CASCADE`).
 */
export const deleteMessagesForChannelInRanges = async ({
  cid,
  execute = true,
  hiddenRanges,
  keepMessageIds,
}: {
  cid: string;
  /**
   * Unix nanoseconds, as the API sends them. `to` is always deleted, `from` only when
   * `from_inclusive` is true. An empty list deletes nothing.
   */
  hiddenRanges: { from: TimestampNS; from_inclusive: boolean; to: TimestampNS }[];
  /** Messages kept even inside a range: the unsent ones, which the server never had. */
  keepMessageIds?: string[];
  execute?: boolean;
}) => {
  if (!hiddenRanges.length) return [];

  // `createdAt` holds unix nanoseconds, so the bounds are too and the comparison is numeric.
  const params: (string | number)[] = [cid];
  const rangeConditions = hiddenRanges.map(({ from, from_inclusive, to }) => {
    params.push(from, to);
    return `(createdAt ${from_inclusive ? '>=' : '>'} ? AND createdAt <= ?)`;
  });
  const conditions = ['cid = ?', `(${rangeConditions.join(' OR ')})`];
  if (keepMessageIds?.length) {
    conditions.push(`id NOT IN (${keepMessageIds.map(() => '?').join(', ')})`);
    params.push(...keepMessageIds);
  }
  const query: [string, (string | number)[]] = [
    `DELETE FROM messages WHERE ${conditions.join(' AND ')}`,
    params,
  ];

  SqliteClient.logger?.('info', 'deleteMessagesForChannelInRanges', {
    cid,
    execute,
    hiddenRanges,
    keepMessageIds,
  });

  if (execute) {
    await SqliteClient.executeSql.apply(null, query);
  }

  return [query];
};
