import type { DraftResponse } from 'stream-chat';

import { withStoredQuotedMessageCollections } from './queries/selectCollectionsForRefs';
import { selectDraftMessageFromDraftForChannels } from './queries/selectDraftMessageFromDraftForChannels';
import { selectMessageForId } from './queries/selectMessageById';

import { mapStorableToDraft } from '../mappers/mapStorableToDraft';
import { createSelectQuery } from '../sqlite-utils/createSelectQuery';
import { SqliteClient } from '../SqliteClient';
import type { TableRow } from '../types';

export const getDraftForChannels = async ({
  channelIds,
  userId,
}: {
  channelIds: string[];
  userId: string;
}) => {
  SqliteClient.logger?.('info', 'getDraftsForChannel', { channelIds });

  const draftRowsWithMessage = await selectDraftMessageFromDraftForChannels(channelIds);

  /*
   * Keeps only drafts without a parent ID: thread drafts are not shown in the channel.
   * TODO: Fix the query to filter out drafts without a parent ID. This can be a bit faster.
   */
  const rowsWithoutParentID = draftRowsWithMessage.filter((row) => row.parentId === null);

  const cidVsDrafts: Record<string, DraftResponse> = {};

  for (const row of rowsWithoutParentID) {
    const channelQuery = createSelectQuery('channels', ['*'], { cid: row.cid });
    const channelRows = await SqliteClient.executeSql.apply(null, channelQuery);

    const quotedMessageRow = await selectMessageForId(row.quotedMessageId);

    const polls = (await SqliteClient.executeSql.apply(
      null,
      createSelectQuery('poll', ['*'], {
        id: quotedMessageRow?.poll_id,
      }),
    )) as unknown as TableRow<'poll'>[];

    cidVsDrafts[row.cid] = await withStoredQuotedMessageCollections(
      mapStorableToDraft({
        channelRow: channelRows[0] as unknown as TableRow<'channels'>,
        userId,
        draftRow: row,
        pollRow: polls[0],
        quotedMessageRow,
      }),
    );
  }
  return cidVsDrafts;
};
