import React from 'react';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { SearchSourceState } from 'stream-chat';

import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { useSearchSourceResultsContext } from '../../../contexts/searchContext/SearchSourceResultsContext';

const isLoadingNextPageSelector = ({ isLoading, items }: SearchSourceState) => ({
  isLoadingNextPage: isLoading && !!items?.length,
});

/** The end of a result list, which shows a skeleton row while the next page loads. */
export const SearchSourceResultListFooter = () => {
  const { SearchSectionSkeleton } = useComponentsContext();
  const { searchSource } = useSearchSourceResultsContext();
  const { isLoadingNextPage } = useStateStore(searchSource.state, isLoadingNextPageSelector);
  return isLoadingNextPage ? <SearchSectionSkeleton rows={1} type={searchSource.type} /> : null;
};
