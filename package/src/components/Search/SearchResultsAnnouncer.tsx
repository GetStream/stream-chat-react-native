import { useCallback, useMemo } from 'react';

import { getSearchSourceStatus } from 'stream-chat';
import type { SearchController, SearchSource } from 'stream-chat';

import { getSearchSectionTitle } from './utils/sectionLabels';

import { useAnnounceOnStateChange } from '../../a11y/hooks/useAnnounceOnStateChange';
import { useSearchContext } from '../../contexts/searchContext/SearchContext';
import type { TranslationContextValue } from '../../contexts/translationContext/TranslationContext';
import { useTranslationContext } from '../../contexts/translationContext/TranslationContext';
import { useStateStores } from '../../hooks/useStateStores';

const RESULT_COUNT_DEBOUNCE_MS = 500;

/**
 * Whether a new text is searched while the results of the last one are kept, which `isLoading` does
 * not report. A new search resets the paging, and any answer moves it.
 */
const isShowingLastResults = ({ hasNext, items, lastQueryError, next, offset }: SearchSource) =>
  !!items && !lastQueryError && hasNext && !next && !offset;

const getAnnouncement = ({
  maxCountPerSource,
  searchController,
  sources,
  t,
}: {
  maxCountPerSource: number;
  searchController: SearchController;
  sources: SearchSource[];
  t: TranslationContextValue['t'];
}) => {
  const searched = sources.filter(({ isActive }) => isActive);
  const statuses = searched.map((source) => getSearchSourceStatus(searchController, source).status);
  if (
    !statuses.length ||
    statuses.some((status) => status === 'loading' || status === 'idle') ||
    searched.some(isShowingLastResults)
  ) {
    return undefined;
  }

  const counts = searched
    .map((source) => {
      const itemCount = source.items?.length ?? 0;
      const count = Math.min(itemCount, maxCountPerSource);
      return { count, hasMore: source.hasNext || itemCount > count, type: source.type };
    })
    .filter(({ count }, index) => count > 0 && statuses[index] === 'results');
  if (!counts.length) {
    return statuses.includes('failed')
      ? undefined
      : t('search.results.none.announcement', 'No search results found');
  }

  const parts = counts.map(({ count, hasMore, type }) => {
    const section = getSearchSectionTitle(t, type);
    return hasMore
      ? t('search.results.countOrMore.announcement', '{{ section }}, {{ count }} or more results', {
          count,
          section,
        })
      : t('search.results.count.announcement', {
          count,
          defaultValue_one: '{{ section }}, {{ count }} result',
          defaultValue_other: '{{ section }}, {{ count }} results',
          section,
        });
  });
  if (counts.every(({ hasMore }) => !hasMore)) {
    parts.push(t('search.results.allLoaded.announcement', 'All results loaded'));
  }
  return parts.join('. ');
};

type SearchResultsAnnouncerProps = {
  /** The sources on screen. */
  sources: SearchSource[];
  /** How many results of a source are on screen at most. */
  maxCountPerSource?: number;
};

/**
 * Tells a screen reader how many results each source has once every source has settled. Renders
 * nothing. A component of its own, so the results do not re-render when the text changes. Mount it
 * only while the SDK accessibility is enabled.
 */
export const SearchResultsAnnouncer = ({
  maxCountPerSource = Number.POSITIVE_INFINITY,
  sources,
}: SearchResultsAnnouncerProps) => {
  const { searchController } = useSearchContext();
  const { t } = useTranslationContext();

  const stores = useMemo(
    () => [searchController.state, ...sources.map((source) => source.state)] as const,
    [searchController, sources],
  );
  const selector = useCallback(
    () => ({ announcement: getAnnouncement({ maxCountPerSource, searchController, sources, t }) }),
    [maxCountPerSource, searchController, sources, t],
  );
  const { announcement } = useStateStores(stores, selector);

  useAnnounceOnStateChange(announcement, {
    debounceMs: RESULT_COUNT_DEBOUNCE_MS,
    repeatsAfterClear: true,
  });

  return null;
};
