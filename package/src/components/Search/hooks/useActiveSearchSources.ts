import { useCallback, useMemo } from 'react';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { SearchController, SearchControllerState, SearchSourceState } from 'stream-chat';

import { useStateStores } from '../../../hooks/useStateStores';

const sourcesSelector = ({ sources }: SearchControllerState) => ({ sources });

/**
 * Returns the sources that are searched. Re-renders only when that set changes.
 *
 * @param searchController The search controller.
 * @returns The active sources, in the order of the controller.
 */
export const useActiveSearchSources = (searchController: SearchController) => {
  const { sources } = useStateStore(searchController.state, sourcesSelector);
  const stores = useMemo(() => sources.map((source) => source.state), [sources]);
  const selector = useCallback(
    (states: readonly SearchSourceState[]) => sources.filter((_, index) => states[index].isActive),
    [sources],
  );
  return useStateStores(stores, selector);
};
