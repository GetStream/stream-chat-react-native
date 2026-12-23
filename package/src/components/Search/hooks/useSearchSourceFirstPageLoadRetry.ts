import { useCallback } from 'react';

import type { SearchController, SearchSource } from 'stream-chat';

import { useFirstPageLoadRetry } from './useFirstPageLoadRetry';
import { useSearchSourceStatus } from './useSearchStatus';

import { runFirstPageQueryAgain } from '../utils/runSearchSourceQuery';

/**
 * Returns what a source shows, with its failed first page kept on screen while a retry runs.
 *
 * @param params.failedMessage Announced when the first page fails.
 * @param params.searchController The search controller.
 * @param params.source The search source.
 * @returns The status, the error to show, whether a retry runs, and the retry when one can help.
 */
export const useSearchSourceFirstPageLoadRetry = ({
  failedMessage,
  searchController,
  source,
}: {
  failedMessage: string;
  searchController: SearchController;
  source: SearchSource;
}) => {
  const sourceStatus = useSearchSourceStatus(searchController, source);
  const failedStatus = sourceStatus.status === 'failed' ? sourceStatus : undefined;
  const reload = useCallback(() => runFirstPageQueryAgain(source), [source]);
  const { error, isRetrying, retry } = useFirstPageLoadRetry({
    failedMessage,
    failedStatus,
    reload,
    searchController,
  });

  return {
    error,
    isRetrying,
    retry,
    status: error ? ('failed' as const) : sourceStatus.status,
  };
};
