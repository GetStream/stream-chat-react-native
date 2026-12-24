import React from 'react';
import { View } from 'react-native';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { SearchSource, SearchSourceState } from 'stream-chat';

import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { useSearchContext } from '../../../contexts/searchContext/SearchContext';
import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import { useStableCallback } from '../../../hooks/useStableCallback';
import { useSearchSourceFirstPageLoadRetry } from '../hooks/useSearchSourceFirstPageLoadRetry';
import type { SearchResultItemComponents } from '../SearchResultFlatList';
import { getSearchResultKey } from '../utils/getSearchResultKey';
import { getSearchSectionName } from '../utils/sectionLabels';

/** How many results a section shows before "See all". */
export const SEARCH_SECTION_PREVIEW_ROW_COUNT = 3;

const SKELETON_ROW_COUNTS: Record<string, number> = { channels: 2 };

// Selects the shown rows one by one, so the pages "See all" loads do not render the section.
const previewSelector = ({ hasNext, items = [] }: SearchSourceState): [boolean, ...unknown[]] => [
  hasNext || items.length > SEARCH_SECTION_PREVIEW_ROW_COUNT,
  ...items.slice(0, SEARCH_SECTION_PREVIEW_ROW_COUNT),
];

export type SearchSectionProps = {
  /** Renders one result. */
  itemComponent: SearchResultItemComponents[string];
  source: SearchSource;
};

/** The first results of a source under its title. Hidden when the source has nothing to show. */
export const SearchSection = React.memo(
  ({ itemComponent: ItemComponent, source }: SearchSectionProps) => {
    const { t } = useTranslationContext();
    const { onSeeAllPress, searchController } = useSearchContext();
    const {
      SearchPartialResultsNote,
      SearchSectionError,
      SearchSectionHeader,
      SearchSectionSkeleton,
    } = useComponentsContext();
    const {
      theme: {
        search: { section },
      },
    } = useTheme();
    const { isRetrying, retry, status } = useSearchSourceFirstPageLoadRetry({
      failedMessage: t('search.sections.failed.title', "Couldn't load {{ section }}", {
        section: getSearchSectionName(t, source.type),
      }),
      searchController,
      source,
    });
    const [hasMoreResults, ...items] = useStateStore(source.state, previewSelector);
    const handleSeeAllPress = useStableCallback(() => onSeeAllPress?.(source));

    if (status === 'idle' || status === 'empty' || status === 'unavailable') return null;

    const hasMore = status === 'results' && hasMoreResults;

    return (
      <View style={section.container} testID={`search-section-${source.type}`}>
        <SearchSectionHeader
          onSeeAllPress={hasMore && onSeeAllPress ? handleSeeAllPress : undefined}
          source={source}
        />
        {status === 'failed' ? (
          <SearchSectionError isRetrying={isRetrying} retry={retry} source={source} />
        ) : status === 'loading' ? (
          <SearchSectionSkeleton
            rows={SKELETON_ROW_COUNTS[source.type] ?? SEARCH_SECTION_PREVIEW_ROW_COUNT}
            type={source.type}
          />
        ) : (
          <>
            <SearchPartialResultsNote source={source} />
            {items.map((item, index) => (
              <ItemComponent item={item} key={getSearchResultKey(item, index)} />
            ))}
          </>
        )}
      </View>
    );
  },
);

SearchSection.displayName = 'SearchSection{search.section}';
