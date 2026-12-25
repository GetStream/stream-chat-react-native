const isKeyPart = (value: unknown): value is number | string =>
  typeof value === 'string' || typeof value === 'number';

/**
 * Returns the list key of a search result from its `cid` and `id`. Messages of one channel share
 * the `cid`, and a channel `id` can repeat across channel types, so both are used.
 *
 * @param item The search result.
 * @param index The index of the result, used when it has neither field.
 * @returns The key.
 */
export const getSearchResultKey = (item: unknown, index: number) => {
  if (typeof item !== 'object' || item === null) return String(index);
  const parts = ['cid' in item ? item.cid : undefined, 'id' in item ? item.id : undefined].filter(
    isKeyPart,
  );
  return parts.length ? parts.join('|') : String(index);
};
