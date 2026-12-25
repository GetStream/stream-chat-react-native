import { SearchChannelsProvider } from './SearchChannelsProvider';

import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { useSearchSourceResultsContext } from '../../../contexts/searchContext/SearchSourceResultsContext';
import type {
  SearchResultFlatListProps,
  SearchResultItemComponents,
} from '../SearchResultFlatList';
import { SearchResultFlatList } from '../SearchResultFlatList';

export type SearchSourceResultListProps = Pick<
  SearchResultFlatListProps,
  'additionalFlatListProps'
> & {
  /** Rows by source `type`, merged over the built-in ones. */
  searchResultItems?: SearchResultItemComponents;
};

/** The results of one source. */
export const SearchSourceResultList = ({
  additionalFlatListProps,
  searchResultItems,
}: SearchSourceResultListProps) => {
  const { searchSource } = useSearchSourceResultsContext();
  const { ChannelSearchResultItem, MessageSearchResultItem, UserSearchResultItem } =
    useComponentsContext();
  const itemComponents: SearchResultItemComponents = {
    channels: ChannelSearchResultItem,
    messages: MessageSearchResultItem,
    users: UserSearchResultItem,
    ...searchResultItems,
  };
  const itemComponent = itemComponents[searchSource.type];

  if (!itemComponent) return null;

  const list = (
    <SearchResultFlatList
      additionalFlatListProps={additionalFlatListProps}
      itemComponent={itemComponent}
      source={searchSource}
    />
  );
  return searchSource.type === 'channels' ? (
    <SearchChannelsProvider>{list}</SearchChannelsProvider>
  ) : (
    list
  );
};
