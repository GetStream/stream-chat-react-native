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
 * @returns The status from `getSearchSourceStatus`.
 */
export const useSearchSourceStatus = (
  searchController: SearchController,
  source: SearchSource,
): SearchSourceStatus => {
  const sources = useMemo(() => [source], [source]);
  const selector = useCallback(
    () => getSearchSourceStatus(searchController, source),
    [searchController, source],
  );
  return useStateStores(useStores(searchController, sources), selector);
};
