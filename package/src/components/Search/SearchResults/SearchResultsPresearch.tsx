import React from 'react';

import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';

/** The hint of an active search without a text. */
export const SearchResultsPresearch = () => {
  const { SearchStatusMessage } = useComponentsContext();
  return <SearchStatusMessage status='idle' />;
};
