import { useMemo } from 'react';

import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import type { SearchResultItemComponents } from '../SearchResultFlatList';

/** The rows of the sections by source `type`, with the given ones merged over the built-in ones. */
export const useSearchSectionItemComponents = (
  sectionItemComponents?: SearchResultItemComponents,
) => {
  const { SearchSectionChannelItem, SearchSectionMessageItem, SearchSectionUserItem } =
    useComponentsContext();

  return useMemo<SearchResultItemComponents>(
    () => ({
      channels: SearchSectionChannelItem,
      messages: SearchSectionMessageItem,
      users: SearchSectionUserItem,
      ...sectionItemComponents,
    }),
    [
      SearchSectionChannelItem,
      SearchSectionMessageItem,
      SearchSectionUserItem,
      sectionItemComponents,
    ],
  );
};
