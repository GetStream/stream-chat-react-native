import React from 'react';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { SearchControllerState } from 'stream-chat';

import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { useSearchContext } from '../../../contexts/searchContext/SearchContext';

const searchQuerySelector = ({ searchQuery }: SearchControllerState) => ({ searchQuery });

/** Reads the typed text on its own, so typing does not render the sections. */
export const SearchNoResultsMessage = () => {
  const { SearchStatusMessage } = useComponentsContext();
  const { searchController } = useSearchContext();
  const { searchQuery } = useStateStore(searchController.state, searchQuerySelector);

  return <SearchStatusMessage searchQuery={searchQuery} status='no_results' />;
};

SearchNoResultsMessage.displayName = 'SearchNoResultsMessage{search.noResultsMessage}';
