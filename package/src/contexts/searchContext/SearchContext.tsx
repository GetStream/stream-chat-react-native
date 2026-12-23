import React, { PropsWithChildren, useContext } from 'react';

import type { SearchController } from 'stream-chat';

import type { ChatSearchProps } from '../../components/Search/ChatSearch';
import { DEFAULT_BASE_CONTEXT_VALUE } from '../utils/defaultBaseContextValue';
import { isTestEnvironment } from '../utils/isTestEnvironment';

export type SearchContextValue = Required<Pick<ChatSearchProps, 'onChannelSelect'>> & {
  /** The controller the search reads and drives. */
  searchController: SearchController;
};

export const SearchContext = React.createContext(DEFAULT_BASE_CONTEXT_VALUE as SearchContextValue);

export const SearchProvider = ({
  children,
  value,
}: PropsWithChildren<{ value: SearchContextValue }>) => (
  <SearchContext.Provider value={value}>{children}</SearchContext.Provider>
);

export const useSearchContext = () => {
  const contextValue = useContext(SearchContext);

  if (contextValue === DEFAULT_BASE_CONTEXT_VALUE && !isTestEnvironment()) {
    throw new Error(
      'The useSearchContext hook was called outside of the SearchContext provider. Render the component inside ChatSearch.',
    );
  }

  return contextValue;
};
