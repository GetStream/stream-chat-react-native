import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { SearchControllerState, SearchSource, SearchSourceState } from 'stream-chat';

import { useSearchContext } from '../../../contexts/searchContext/SearchContext';
import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import { primitives } from '../../../theme';
import { Button } from '../../ui/Button/Button';
import { getSearchSectionTitle } from '../utils/sectionLabels';

const sourcesSelector = ({ sources }: SearchControllerState) => ({ sources });
const isActiveSelector = ({ isActive }: SearchSourceState) => ({ isActive });

const SearchSourceFilterButton = ({ source }: { source: SearchSource }) => {
  const { t } = useTranslationContext();
  const { searchController } = useSearchContext();
  const {
    theme: {
      search: { resultsHeader },
    },
  } = useTheme();
  const { isActive } = useStateStore(source.state, isActiveSelector);

  const onPress = () => {
    if (source.isActive) {
      searchController.deactivateSource(source.type);
      return;
    }
    searchController.activateSource(source.type);
    const { searchQuery } = searchController;
    if (searchQuery && (!source.items?.length || source.searchQuery !== searchQuery)) {
      void source.search(searchQuery);
    }
  };

  return (
    <Button
      label={getSearchSectionTitle(t, source.type)}
      onPress={onPress}
      selected={isActive}
      size='sm'
      style={[styles.button, resultsHeader.button]}
      testID={`search-source-filter-${source.type}`}
      type='outline'
      variant='secondary'
    />
  );
};

/** The buttons that pick which sources are searched. A single source shows none. */
export const SearchResultsHeader = () => {
  const { searchController } = useSearchContext();
  const {
    theme: {
      search: { resultsHeader },
    },
  } = useTheme();
  const { sources } = useStateStore(searchController.state, sourcesSelector);

  if (sources.length < 2) return null;

  return (
    <ScrollView
      contentContainerStyle={[styles.contentContainer, resultsHeader.contentContainer]}
      horizontal
      keyboardShouldPersistTaps='handled'
      showsHorizontalScrollIndicator={false}
      style={[styles.container, resultsHeader.container]}
      testID='search-results-header'
    >
      {sources.map((source) => (
        <SearchSourceFilterButton key={source.type} source={source} />
      ))}
    </ScrollView>
  );
};

SearchResultsHeader.displayName = 'SearchResultsHeader{search.resultsHeader}';

const styles = StyleSheet.create({
  button: { width: 'auto' },
  container: { flexGrow: 0 },
  contentContainer: {
    gap: primitives.spacingXs,
    paddingBottom: primitives.spacingSm,
    paddingHorizontal: primitives.spacingMd,
  },
});
