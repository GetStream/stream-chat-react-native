import { useCallback, useMemo } from 'react';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import { getSearchSourceStatus, getSearchStatus } from 'stream-chat';
import type {
  SearchController,
  SearchControllerState,
  SearchSource,
  SearchSourceStatus,
  SearchStatus,
} from 'stream-chat';

import { useStateStores } from '../../../hooks/useStateStores';

const sourcesSelector = ({ sources }: SearchControllerState) => ({ sources });

/** The status reads the controller and the sources together, so it needs the stores of all of them. */
const useStores = (searchController: SearchController, sources: SearchSource[]) =>
  useMemo(
    () => [searchController.state, ...sources.map((source) => source.state)] as const,
    [searchController, sources],
  );

/**
 * Returns what the whole search shows. Re-renders only when the status changes.
 *
 * @param searchController The search controller.
 * @returns The status from `getSearchStatus`.
 */
export const useSearchStatus = (searchController: SearchController): SearchStatus => {
  const { sources } = useStateStore(searchController.state, sourcesSelector);
  const selector = useCallback(() => getSearchStatus(searchController), [searchController]);
  return useStateStores(useStores(searchController, sources), selector);
};

/**
 * Returns what one search source shows. Re-renders only when the status changes.
 *
 * @param searchController The search controller.
 * @param source The search source.
 * @param options.keepsResultsWhileTyping Whether the last answer stays during the typing pause,
 * instead of `loading` from the first key press.
 * @returns The status from `getSearchSourceStatus`.
 */
export const useSearchSourceStatus = (
  searchController: SearchController,
  source: SearchSource,
  { keepsResultsWhileTyping = false }: { keepsResultsWhileTyping?: boolean } = {},
): SearchSourceStatus => {
  const sources = useMemo(() => [source], [source]);
  const selector = useCallback((): SearchSourceStatus => {
    const sourceStatus = getSearchSourceStatus(searchController, source);
    const { items } = source;
    // The controller has the new text a moment before the source schedules it, hence `idle`.
    const isTyping = sourceStatus.status === 'loading' || sourceStatus.status === 'idle';
    if (!keepsResultsWhileTyping || !isTyping || !items) return sourceStatus;
    return { status: items.length ? 'results' : 'empty' };
  }, [keepsResultsWhileTyping, searchController, source]);
  return useStateStores(useStores(searchController, sources), selector);
};
