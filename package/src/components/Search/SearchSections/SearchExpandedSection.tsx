import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { SearchSource } from 'stream-chat';

import { SearchNoResultsMessage } from './SearchNoResultsMessage';

import { useChatContext } from '../../../contexts/chatContext/ChatContext';
import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { useSearchContext } from '../../../contexts/searchContext/SearchContext';
import { SearchSourceResultsProvider } from '../../../contexts/searchContext/SearchSourceResultsContext';
import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import { generateRandomId } from '../../../utils/utils';
import { NotificationTargetProvider } from '../../Notifications/NotificationTargetContext';
import { cancelSearchResultOpen } from '../hooks/useSearchResultOpenFeedback';
import { useSearchSectionItemComponents } from '../hooks/useSearchSectionItemComponents';
import { useSearchSourceFirstPageLoadRetry } from '../hooks/useSearchSourceFirstPageLoadRetry';
import { SearchResultFlatList, type SearchResultItemComponents } from '../SearchResultFlatList';
import { SearchRoot, type SearchRootProps } from '../SearchRoot';
import { getSearchSectionName } from '../utils/sectionLabels';

export type SearchExpandedSectionProps = Pick<
  SearchRootProps,
  'onChannelSelect' | 'onStartChat' | 'onThreadSelect' | 'onUserSelect'
> & {
  /** The `type` of the source given to `onSeeAllPress` of `ChatSearch`. */
  sourceType: SearchSource['type'];
  /** Leaves the screen. The header has a back button only when it is set. */
  onBackPress?: () => void;
  /** Rows by source `type`, as given to `SearchSections`. */
  sectionItemComponents?: SearchResultItemComponents;
};

/**
 * Every result of one source for the text searched in `ChatSearch`. Render it on the screen opened
 * from `onSeeAllPress`.
 */
export const SearchExpandedSection = ({
  onBackPress,
  onChannelSelect,
  onStartChat,
  onThreadSelect,
  onUserSelect,
  sectionItemComponents,
  sourceType,
}: SearchExpandedSectionProps) => {
  const { client, searchController } = useChatContext();
  const [notificationHostId] = useState(() => `search:${generateRandomId()}`);
  const itemComponent = useSearchSectionItemComponents(sectionItemComponents)[sourceType];
  const source = searchController.getSource(sourceType);

  useEffect(() => () => cancelSearchResultOpen(client), [client]);

  if (!source || !itemComponent) return null;

  return (
    <SearchRoot
      onChannelSelect={onChannelSelect}
      onStartChat={onStartChat}
      onThreadSelect={onThreadSelect}
      onUserSelect={onUserSelect}
    >
      <NotificationTargetProvider hostId={notificationHostId} panel='search'>
        <SearchExpandedSectionContent
          itemComponent={itemComponent}
          onBackPress={onBackPress}
          source={source}
        />
      </NotificationTargetProvider>
    </SearchRoot>
  );
};

SearchExpandedSection.displayName = 'SearchExpandedSection{search.expandedSection}';

const SearchExpandedSectionContent = ({
  itemComponent,
  onBackPress,
  source,
}: {
  itemComponent: SearchResultItemComponents[string];
  source: SearchSource;
  onBackPress?: () => void;
}) => {
  const { t } = useTranslationContext();
  const { searchController } = useSearchContext();
  const {
    NotificationList,
    SearchExpandedSectionHeader,
    SearchPartialResultsNote,
    SearchSectionError,
    SearchSourceResultsLoadingIndicator,
  } = useComponentsContext();
  const {
    theme: {
      search: { expandedSection },
      semantics,
    },
  } = useTheme();
  const { isRetrying, retry, status } = useSearchSourceFirstPageLoadRetry({
    failedMessage: t('search.sections.failed.title', "Couldn't load {{ section }}", {
      section: getSearchSectionName(t, source.type),
    }),
    searchController,
    source,
  });
  const contextValue = useMemo(() => ({ searchSource: source }), [source]);

  return (
    <SearchSourceResultsProvider value={contextValue}>
      <View
        style={[
          styles.container,
          { backgroundColor: semantics.backgroundCoreApp },
          expandedSection.container,
        ]}
        testID='search-expanded-section'
      >
        <SearchExpandedSectionHeader onBackPress={onBackPress} source={source} />
        {status === 'failed' ? (
          <SearchSectionError isRetrying={isRetrying} retry={retry} source={source} />
        ) : status === 'loading' ? (
          <SearchSourceResultsLoadingIndicator />
        ) : status === 'results' ? (
          <>
            <SearchPartialResultsNote source={source} />
            <SearchResultFlatList itemComponent={itemComponent} source={source} />
          </>
        ) : (
          <SearchNoResultsMessage />
        )}
        <NotificationList />
      </View>
    </SearchSourceResultsProvider>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
});
