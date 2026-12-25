import type { PropsWithChildren } from 'react';
import React, { useContext } from 'react';

import type { SearchSource } from 'stream-chat';

import { DEFAULT_BASE_CONTEXT_VALUE } from '../utils/defaultBaseContextValue';
import { isTestEnvironment } from '../utils/isTestEnvironment';

export type SearchSourceResultsContextValue = {
  /** The source whose results are rendered. */
  searchSource: SearchSource;
};

export const SearchSourceResultsContext = React.createContext(
  DEFAULT_BASE_CONTEXT_VALUE as SearchSourceResultsContextValue,
);

export const SearchSourceResultsProvider = ({
  children,
  value,
}: PropsWithChildren<{ value: SearchSourceResultsContextValue }>) => (
  <SearchSourceResultsContext.Provider value={value}>
    {children}
  </SearchSourceResultsContext.Provider>
);

export const useSearchSourceResultsContext = () => {
  const contextValue = useContext(SearchSourceResultsContext);

  if (contextValue === DEFAULT_BASE_CONTEXT_VALUE && !isTestEnvironment()) {
    throw new Error(
      'The useSearchSourceResultsContext hook was called outside of the SearchSourceResultsContext provider. Render the component inside SearchSourceResults.',
    );
  }

  return contextValue;
};
