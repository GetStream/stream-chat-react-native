import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { SearchControllerState } from 'stream-chat';

import { useAccessibilityContext } from '../../../contexts/accessibilityContext/AccessibilityContext';
import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { useSearchContext } from '../../../contexts/searchContext/SearchContext';
import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { useActiveSearchSources } from '../hooks/useActiveSearchSources';
import { SearchResultsAnnouncer } from '../SearchResultsAnnouncer';

const hasSearchQuerySelector = ({ searchQuery }: SearchControllerState) => ({
  hasSearchQuery: !!searchQuery,
});

/** Takes no props itself. Typed open, so an override such as `SearchSections` can have its own. */
export type SearchResultsProps = object;

/** The results of each active source as a full list. */
export const SearchResults = (_props: SearchResultsProps) => {
  const { SearchResultsHeader, SearchResultsPresearch, SearchSourceResults } =
    useComponentsContext();
  const { enabled: isAccessibilityEnabled } = useAccessibilityContext();
  const { searchController } = useSearchContext();
  const {
    theme: {
      search: { results },
    },
  } = useTheme();
  const { hasSearchQuery } = useStateStore(searchController.state, hasSearchQuerySelector);
  const activeSources = useActiveSearchSources(searchController);

  return (
    <View style={[styles.container, results.container]} testID='search-results'>
      {isAccessibilityEnabled ? <SearchResultsAnnouncer sources={activeSources} /> : null}
      <SearchResultsHeader />
      {hasSearchQuery ? (
        activeSources.map((source) => (
          <SearchSourceResults key={source.type} searchSource={source} />
        ))
      ) : (
        <SearchResultsPresearch />
      )}
    </View>
  );
};

SearchResults.displayName = 'SearchResults{search.results}';

const styles = StyleSheet.create({
  container: { flex: 1 },
});
