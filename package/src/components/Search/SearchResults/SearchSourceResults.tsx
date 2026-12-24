import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import type { SearchSource } from 'stream-chat';

import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { useSearchContext } from '../../../contexts/searchContext/SearchContext';
import { SearchSourceResultsProvider } from '../../../contexts/searchContext/SearchSourceResultsContext';
import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import { useSearchSourceFirstPageLoadRetry } from '../hooks/useSearchSourceFirstPageLoadRetry';

export type SearchSourceResultsProps = {
  searchSource: SearchSource;
};

/** The results of one source, or its loading, empty or failed state. */
export const SearchSourceResults = ({ searchSource }: SearchSourceResultsProps) => {
  const { t } = useTranslationContext();
  const { searchController } = useSearchContext();
  const {
    SearchSourceResultList,
    SearchSourceResultsEmpty,
    SearchSourceResultsLoadingIndicator,
    SearchStatusMessage,
  } = useComponentsContext();
  const {
    theme: {
      search: { sourceResults },
    },
  } = useTheme();
  const { isRetrying, retry, status } = useSearchSourceFirstPageLoadRetry({
    failedMessage: t('search.failed.title', "Couldn't load results"),
    keepsResultsWhileTyping: true,
    searchController,
    source: searchSource,
  });
  const contextValue = useMemo(() => ({ searchSource }), [searchSource]);

  if (status === 'idle') return null;

  return (
    <SearchSourceResultsProvider value={contextValue}>
      <View style={[styles.container, sourceResults.container]} testID='search-source-results'>
        {status === 'failed' ? (
          <SearchStatusMessage isRetrying={isRetrying} retry={retry} status='failed' />
        ) : status === 'loading' ? (
          <SearchSourceResultsLoadingIndicator />
        ) : status === 'results' ? (
          <SearchSourceResultList />
        ) : (
          <SearchSourceResultsEmpty />
        )}
      </View>
    </SearchSourceResultsProvider>
  );
};

SearchSourceResults.displayName = 'SearchSourceResults{search.sourceResults}';

const styles = StyleSheet.create({
  container: { flex: 1 },
});
