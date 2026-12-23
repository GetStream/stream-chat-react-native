import React from 'react';

import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { useSearchSourceResultsContext } from '../../../contexts/searchContext/SearchSourceResultsContext';

const SKELETON_ROW_COUNT = 8;

/** The first page of a source that is loading. */
export const SearchSourceResultsLoadingIndicator = () => {
  const { SearchSectionSkeleton } = useComponentsContext();
  const { searchSource } = useSearchSourceResultsContext();
  return <SearchSectionSkeleton rows={SKELETON_ROW_COUNT} type={searchSource.type} />;
};
