import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { SearchControllerState } from 'stream-chat';

import { useAnnounceOnStateChange } from '../../../a11y/hooks/useAnnounceOnStateChange';
import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { useSearchContext } from '../../../contexts/searchContext/SearchContext';
import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import { primitives } from '../../../theme';
import { useActiveSearchSources } from '../hooks/useActiveSearchSources';
import { getMaxQueryLength } from '../utils/queryLength';

/** Says how long a search can be once the text is that long. */
export const SearchQueryLimitNotice = () => {
  const { t } = useTranslationContext();
  const { SearchNotice } = useComponentsContext();
  const { searchController } = useSearchContext();
  const {
    theme: {
      search: { queryLimitNotice },
    },
  } = useTheme();
  const activeSources = useActiveSearchSources(searchController);
  const maxQueryLength = getMaxQueryLength(activeSources);
  const isLimitReachedSelector = useMemo(
    () =>
      ({ searchQuery }: Partial<SearchControllerState>) => ({
        isLimitReached:
          typeof maxQueryLength === 'number' &&
          Array.from(searchQuery ?? '').length >= maxQueryLength,
      }),
    [maxQueryLength],
  );
  const { isLimitReached } = useStateStore(searchController.state, isLimitReachedSelector);
  const title = isLimitReached
    ? t('search.queryLimit.title', 'Searches can be up to {{ maxQueryLength }} characters', {
        maxQueryLength,
      })
    : undefined;
  useAnnounceOnStateChange(title);

  if (!title) return null;
  return (
    <View style={[styles.container, queryLimitNotice.container]}>
      <SearchNotice title={title} type='warning' />
    </View>
  );
};

SearchQueryLimitNotice.displayName = 'SearchQueryLimitNotice{search.queryLimitNotice}';

const styles = StyleSheet.create({
  container: {
    paddingBottom: primitives.spacingSm,
    paddingHorizontal: primitives.spacingMd,
  },
});
