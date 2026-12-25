import React, { useCallback, useEffect } from 'react';
import { Keyboard, ScrollView, StyleSheet, View } from 'react-native';

import { getSearchSourceStatus } from 'stream-chat';

import { SearchNoResultsMessage } from './SearchNoResultsMessage';
import { SEARCH_SECTION_PREVIEW_ROW_COUNT } from './SearchSection';

import { useAccessibilityContext } from '../../../contexts/accessibilityContext/AccessibilityContext';
import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { useSearchContext } from '../../../contexts/searchContext/SearchContext';
import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import { useActiveSearchSources } from '../hooks/useActiveSearchSources';
import { useFirstPageLoadRetry } from '../hooks/useFirstPageLoadRetry';
import { useSearchSectionItemComponents } from '../hooks/useSearchSectionItemComponents';
import { useSearchStatus } from '../hooks/useSearchStatus';
import type { SearchResultItemComponents } from '../SearchResultFlatList';
import { SearchResultsAnnouncer } from '../SearchResultsAnnouncer';
import { runFirstPageQueryAgain } from '../utils/runSearchSourceQuery';

export type SearchSectionsProps = {
  /**
   * Rows by source `type`, merged over the built-in ones. A source without a row has no section.
   */
  sectionItemComponents?: SearchResultItemComponents;
};

/**
 * The results as one section per source, each with its first results and "See all", which needs
 * `onSeeAllPress` of `ChatSearch`. Set it as the `SearchResults` override and give `Chat` a
 * controller whose sources search together, such as the ones of `UnifiedSearch`.
 */
export const SearchSections = ({ sectionItemComponents }: SearchSectionsProps) => {
  const { t } = useTranslationContext();
  const { SearchQueryLimitNotice, SearchSection, SearchStatusMessage } = useComponentsContext();
  const { enabled: isAccessibilityEnabled } = useAccessibilityContext();
  const { searchController } = useSearchContext();
  const {
    theme: {
      search: { sections },
    },
  } = useTheme();
  const searchStatus = useSearchStatus(searchController);
  const activeSources = useActiveSearchSources(searchController);
  const itemComponents = useSearchSectionItemComponents(sectionItemComponents);

  useEffect(() => {
    if (searchController.sources.length < 2) return;
    if (!searchController.config.keepSingleActiveSource) return;
    console.warn(
      'SearchSections: the search controller keeps a single source active, so only one section searches. Pass `config: { keepSingleActiveSource: false }` to the SearchController.',
    );
  }, [searchController]);

  const failedStatus = searchStatus.status === 'failed' ? searchStatus : undefined;
  const reload = useCallback(
    () =>
      Promise.all(
        searchController.activeSources
          .filter((source) => getSearchSourceStatus(searchController, source).status === 'failed')
          .map(runFirstPageQueryAgain),
      ),
    [searchController],
  );
  const { error, isRetrying, retry } = useFirstPageLoadRetry({
    failedMessage: t('search.failed.title', "Couldn't load results"),
    failedStatus,
    reload,
    searchController,
  });

  return (
    <View style={[styles.container, sections.container]} testID='search-sections'>
      {isAccessibilityEnabled ? (
        <SearchResultsAnnouncer
          maxCountPerSource={SEARCH_SECTION_PREVIEW_ROW_COUNT}
          sources={activeSources}
        />
      ) : null}
      <SearchQueryLimitNotice />
      {error ? (
        <SearchStatusMessage isRetrying={isRetrying} retry={retry} status='failed' />
      ) : searchStatus.status === 'idle' ? (
        <SearchStatusMessage status='idle' />
      ) : searchStatus.status === 'no_results' ? (
        <SearchNoResultsMessage />
      ) : (
        <ScrollView
          contentContainerStyle={sections.contentContainer}
          keyboardShouldPersistTaps='handled'
          onScrollBeginDrag={Keyboard.dismiss}
        >
          {activeSources.map((source) => {
            const itemComponent = itemComponents[source.type];
            return itemComponent ? (
              <SearchSection itemComponent={itemComponent} key={source.type} source={source} />
            ) : null;
          })}
        </ScrollView>
      )}
    </View>
  );
};

SearchSections.displayName = 'SearchSections{search.sections}';

const styles = StyleSheet.create({
  container: { flex: 1 },
});
