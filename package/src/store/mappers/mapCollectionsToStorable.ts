import type { EnrichedCollectionResponse, LocalMessage, MessageResponse } from 'stream-chat';

import { mapTimestampToStorable } from './mapTimestampToStorable';

import type { TableRow } from '../types';

export const mapCollectionToStorable = (
  ref: string,
  collection: EnrichedCollectionResponse,
): TableRow<'collections'> => {
  const { created_at, custom, id, name, status, updated_at, user_id } = collection;

  return {
    createdAt: mapTimestampToStorable(created_at),
    // `null` rather than `undefined`, so a collection that is no longer found drops its old data.
    custom: custom ? JSON.stringify(custom) : null,
    id,
    name,
    ref,
    status,
    updatedAt: mapTimestampToStorable(updated_at),
    userId: user_id ?? null,
  };
};

/**
 * The resolved collections a message carries, its quoted message's included, as rows keyed by
 * reference. A copy whose lookup failed carries no `collections` and yields no rows.
 */
export const mapCollectionsToStorable = (
  message: MessageResponse | LocalMessage,
): TableRow<'collections'>[] => {
  const rowsByRef: Record<string, TableRow<'collections'>> = {};
  [message.quoted_message?.collections, message.collections].forEach((collections) => {
    Object.entries(collections ?? {}).forEach(([ref, collection]) => {
      rowsByRef[ref] = mapCollectionToStorable(ref, collection);
    });
  });
  return Object.values(rowsByRef);
};
