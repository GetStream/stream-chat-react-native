import { useEffect, useRef, useState } from 'react';

import type { SearchController, SearchControllerState, SearchStatus } from 'stream-chat';

import { useAnnounceOnStateChange } from '../../../a11y/hooks/useAnnounceOnStateChange';
import { useStableCallback } from '../../../hooks/useStableCallback';

const searchQuerySelector = ({ searchQuery }: SearchControllerState) => ({ searchQuery });

export type UseFirstPageLoadRetryParams = {
  /** Announced when an error appears, also after a retry that failed again. */
  failedMessage?: string;
  /** The status of the failed first page, while there is one. */
  failedStatus?: Extract<SearchStatus, { status: 'failed' }>;
  /** Runs the first page query again. */
  reload: () => Promise<unknown>;
  searchController: SearchController;
};

/**
 * Retries a failed first page. The error stays while the retry runs, so the message and its button
 * do not flash away. A new text ends the wait, since the retry no longer matters.
 *
 * @param params The error, its announcement and the query to run again.
 * @returns The error to show, whether a retry runs, and the function that starts one. It is
 * `undefined` for an error that a retry cannot fix.
 */
export const useFirstPageLoadRetry = ({
  failedMessage,
  failedStatus,
  reload,
  searchController,
}: UseFirstPageLoadRetryParams) => {
  const [retriedError, setRetriedError] = useState<Error>();
  const runningRetryRef = useRef<Promise<unknown>>(undefined);

  const endRetry = useStableCallback(() => {
    runningRetryRef.current = undefined;
    setRetriedError(undefined);
  });

  useEffect(
    () => () => {
      runningRetryRef.current = undefined;
    },
    [],
  );

  useEffect(() => {
    if (!retriedError) return;
    return searchController.state.subscribeWithSelector(
      searchQuerySelector,
      (_searchQuery, previous) => {
        if (previous) endRetry();
      },
    );
  }, [endRetry, retriedError, searchController]);

  const retry = useStableCallback(() => {
    if (runningRetryRef.current || !failedStatus) return;
    setRetriedError(failedStatus.error);
    const runningRetry = reload().catch(() => undefined);
    runningRetryRef.current = runningRetry;
    void runningRetry.then(() => {
      if (runningRetryRef.current === runningRetry) endRetry();
    });
  });

  const isRetrying = !!retriedError;
  const error = retriedError ?? failedStatus?.error;
  useAnnounceOnStateChange(error && !isRetrying ? failedMessage : undefined, {
    repeatsAfterClear: true,
  });

  return { error, isRetrying, retry: isRetrying || failedStatus?.retryable ? retry : undefined };
};
