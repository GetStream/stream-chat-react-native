import type { EnrichedCollectionResponse, MessageResponse } from 'stream-chat';

import { mapStorableToTimestamp } from './mapStorableToTimestamp';

import type { TableRow } from '../types';

export const mapStorableToCollection = (
  row: TableRow<'collections'>,
): EnrichedCollectionResponse => {
  const { createdAt, custom, id, name, status, updatedAt, userId } = row;

  return {
    id,
    name,
    status: status as EnrichedCollectionResponse['status'],
    ...(createdAt != null ? { created_at: mapStorableToTimestamp(createdAt) } : {}),
    ...(custom ? { custom: JSON.parse(custom) } : {}),
    ...(updatedAt != null ? { updated_at: mapStorableToTimestamp(updatedAt) } : {}),
    ...(userId ? { user_id: userId } : {}),
  };
};

type MessageWithCollections = Pick<MessageResponse, 'collection_refs' | 'collections'>;

const withCollections = <T extends MessageWithCollections>(
  message: T,
  rowsByRef: Record<string, TableRow<'collections'>>,
): T => {
  const refs = message.collection_refs ?? [];
  const entries = refs.flatMap((ref) =>
    rowsByRef[ref] ? [[ref, mapStorableToCollection(rowsByRef[ref])] as const] : [],
  );
  const { collections: _collections, ...rest } = message;
  // No stored entry for any reference reads as a copy whose lookup failed, not as one in flight.
  return entries.length
    ? ({ ...rest, collections: Object.fromEntries(entries) } as T)
    : (rest as T);
};

/** The references of a stored message and its quoted message, to look their collections up by. */
export const collectionRefsOfMessage = (
  message: MessageWithCollections & {
    quoted_message?: MessageWithCollections | null;
  },
) => [...(message.collection_refs ?? []), ...(message.quoted_message?.collection_refs ?? [])];

/**
 * Puts the stored collections back on a message and its quoted message, which the message row
 * keeps only as references.
 */
export const mapStorableToCollections = <
  T extends MessageWithCollections & { quoted_message?: MessageWithCollections | null },
>(
  message: T,
  rowsByRef: Record<string, TableRow<'collections'>>,
): T => {
  if (!collectionRefsOfMessage(message).length) {
    return message;
  }
  const withOwnCollections = withCollections(message, rowsByRef);
  return message.quoted_message
    ? { ...withOwnCollections, quoted_message: withCollections(message.quoted_message, rowsByRef) }
    : withOwnCollections;
};
