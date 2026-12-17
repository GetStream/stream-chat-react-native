import type { DraftResponse } from 'stream-chat';

import {
  collectionRefsOfMessage,
  mapStorableToCollections,
} from '../../mappers/mapStorableToCollections';
import { createSelectQuery } from '../../sqlite-utils/createSelectQuery';
import { SqliteClient } from '../../SqliteClient';
import type { TableRow } from '../../types';

/** The stored collections for the given references, keyed by reference. */
export const selectCollectionsForRefs = async (
  refs: string[],
): Promise<Record<string, TableRow<'collections'>>> => {
  const uniqueRefs = [...new Set(refs)];
  if (!uniqueRefs.length) {
    return {};
  }

  const rows = (await SqliteClient.executeSql.apply(
    null,
    createSelectQuery('collections', ['*'], { ref: uniqueRefs }),
  )) as unknown as TableRow<'collections'>[];

  return Object.fromEntries(rows.map((row) => [row.ref, row]));
};

/** Puts the stored collections back on a draft's quoted message. */
export const withStoredQuotedMessageCollections = async (
  draft: DraftResponse,
): Promise<DraftResponse> => {
  if (!draft.quoted_message) {
    return draft;
  }
  const collectionsByRef = await selectCollectionsForRefs(
    collectionRefsOfMessage(draft.quoted_message),
  );
  return {
    ...draft,
    quoted_message: mapStorableToCollections(draft.quoted_message, collectionsByRef),
  };
};
