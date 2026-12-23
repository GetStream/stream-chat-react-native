import { useCallback, useMemo } from 'react';

import { getSearchSourceStatus } from 'stream-chat';
import type { SearchController, SearchSource } from 'stream-chat';

import { useAnnounceOnStateChange } from '../../../a11y/hooks/useAnnounceOnStateChange';
import { useAccessibilityContext } from '../../../contexts/accessibilityContext/AccessibilityContext';
import {
  TranslationContextValue,
  useTranslationContext,
} from '../../../contexts/translationContext/TranslationContext';
import { useStateStores } from '../../../hooks/useStateStores';
import { getSearchSectionTitle } from '../utils/sectionLabels';

const RESULT_COUNT_DEBOUNCE_MS = 500;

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
  if (!statuses.length || statuses.some((status) => status === 'loading' || status === 'idle')) {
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

/**
 * Tells a screen reader how many results each source has once every source has settled. Does nothing
 * while the SDK accessibility is disabled.
 *
 * @param params.maxCountPerSource How many results of a source are on screen at most.
 * @param params.searchController The search controller.
 * @param params.sources The sources on screen.
 */
export const useAnnounceSearchResults = ({
  maxCountPerSource = Number.POSITIVE_INFINITY,
  searchController,
  sources,
}: {
  searchController: SearchController;
  sources: SearchSource[];
  maxCountPerSource?: number;
}) => {
  const { enabled } = useAccessibilityContext();
  const { t } = useTranslationContext();

  const stores = useMemo(
    () =>
      enabled
        ? ([searchController.state, ...sources.map((source) => source.state)] as const)
        : undefined,
    [enabled, searchController, sources],
  );
  const selector = useCallback(
    () => ({ announcement: getAnnouncement({ maxCountPerSource, searchController, sources, t }) }),
    [maxCountPerSource, searchController, sources, t],
  );

  useAnnounceOnStateChange(useStateStores(stores, selector)?.announcement, {
    debounceMs: RESULT_COUNT_DEBOUNCE_MS,
  });
};
