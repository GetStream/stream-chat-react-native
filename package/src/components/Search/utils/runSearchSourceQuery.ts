import type { SearchSource } from 'stream-chat';

type SearchSourceWithImmediateQuery = SearchSource & {
  executeQuery: (searchQuery?: string) => Promise<void> | void;
};

const runsQueriesAtOnce = (source: SearchSource): source is SearchSourceWithImmediateQuery =>
  'executeQuery' in source && typeof source.executeQuery === 'function';

/**
 * Runs the first page of the source's current text again, without the typing pause when the source
 * supports it.
 *
 * @param source The source to query.
 * @returns A promise that settles with the query.
 */
export const runFirstPageQueryAgain = (source: SearchSource) => {
  const { searchQuery } = source;
  return Promise.resolve(
    runsQueriesAtOnce(source) ? source.executeQuery(searchQuery) : source.search(searchQuery),
  );
};

/**
 * Loads the next page of the source, also right after a failed one, which `search()` would skip.
 *
 * @param source The source to query.
 * @returns A promise that settles with the query.
 */
export const loadNextPageNow = (source: SearchSource) =>
  Promise.resolve(runsQueriesAtOnce(source) ? source.executeQuery() : source.search());
