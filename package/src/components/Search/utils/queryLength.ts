import type { SearchSource } from 'stream-chat';

/**
 * Returns the smallest `maxQueryLength` of the active sources.
 *
 * @param sources The sources of the search controller.
 * @returns The limit, or `undefined` when no active source sets one.
 */
export const getMaxQueryLength = (sources: SearchSource[]) =>
  sources.reduce<number | undefined>((limit, source) => {
    if (!source.isActive || typeof source.maxQueryLength !== 'number') return limit;
    return typeof limit === 'number'
      ? Math.min(limit, source.maxQueryLength)
      : source.maxQueryLength;
  }, undefined);

/**
 * Cuts the text to `limit` code points, which is how the server counts them. The `maxLength` of a
 * `TextInput` counts UTF-16 units and would stop earlier on emoji.
 *
 * @param text The typed text.
 * @param limit The longest allowed text, or `undefined` for no limit.
 * @returns The text, cut when it is too long.
 */
export const limitQuery = (text: string, limit: number | undefined) => {
  if (typeof limit !== 'number') return text;
  const codePoints = Array.from(text);
  return codePoints.length > limit ? codePoints.slice(0, limit).join('') : text;
};
