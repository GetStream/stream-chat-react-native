import type { DBGetScheduledMessagesType, ScheduledMessageResponse } from 'stream-chat';

import { mapStorableToScheduledMessage } from '../mappers/mapStorableToScheduledMessage';
import { tables } from '../schema';
import { SqliteClient } from '../SqliteClient';
import type { Scalar, TableRow, TableRowJoinedUser } from '../types';

/**
 * Fetches the stored scheduled messages with their messages, earliest `scheduled_at` first, as the
 * server and `ScheduledMessagePaginator` order them.
 *
 * @param params.cid Only this channel's, when given.
 * @param params.statuses Only these statuses, when given.
 * @param params.limit Maximum number of scheduled messages to return.
 * @returns The scheduled messages.
 */
export const getScheduledMessages = async ({
  cid,
  limit,
  statuses,
}: DBGetScheduledMessagesType): Promise<ScheduledMessageResponse[]> => {
  const userColumnNames = Object.keys(tables.users.columns)
    .map((name) => `'${name}', b.${name}`)
    .join(', ');
  const messageColumnNames = Object.keys(tables.messages.columns)
    .map((name) => `'${name}', a.${name}`)
    .join(', ');
  const scheduledMessageColumnNames = Object.keys(tables.scheduledMessages.columns)
    .map((name) => `'${name}', s.${name}`)
    .join(', ');

  const conditions: string[] = [];
  const params: Scalar[] = [];
  if (cid) {
    conditions.push('s.cid = ?');
    params.push(cid);
  }
  if (statuses?.length) {
    conditions.push(`s.status in (${Array(statuses.length).fill('?').join(',')})`);
    params.push(...statuses);
  }
  if (limit) params.push(limit);

  SqliteClient.logger?.('info', 'getScheduledMessages', { cid, limit, statuses });

  const result = await SqliteClient.executeSql(
    `SELECT
      json_object(
        'messageRow', json_object(
          'user', json_object(
            ${userColumnNames}
          ),
          ${messageColumnNames}
        ),
        'scheduledMessageRow', json_object(
          ${scheduledMessageColumnNames}
        )
      ) as value
    FROM scheduledMessages s
    JOIN messages a
    ON a.id = s.id
    LEFT JOIN
      users b
    ON b.id = a.userId
    ${conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''}
    ORDER BY a.scheduledAt ASC, s.createdAt ASC, s.id ASC
    ${limit ? 'LIMIT ?' : ''}`,
    params,
  );

  return result.map((row) =>
    mapStorableToScheduledMessage(
      JSON.parse(row.value) as {
        messageRow: TableRowJoinedUser<'messages'>;
        scheduledMessageRow: TableRow<'scheduledMessages'>;
      },
    ),
  );
};
