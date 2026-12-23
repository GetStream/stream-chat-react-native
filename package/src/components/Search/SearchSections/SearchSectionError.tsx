import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import type { SearchSource } from 'stream-chat';

import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import { primitives } from '../../../theme';
import { getSearchSectionName } from '../utils/sectionLabels';

export type SearchSectionErrorProps = {
  isRetrying: boolean;
  source: SearchSource;
  /** Searches the source again. "Try again" only shows when it is set. */
  retry?: () => void;
};

/** A section that failed while the other sections loaded. */
export const SearchSectionError = ({ isRetrying, retry, source }: SearchSectionErrorProps) => {
  const { t } = useTranslationContext();
  const { SearchNotice, SearchRetryButton } = useComponentsContext();
  const {
    theme: {
      search: { sectionError },
    },
  } = useTheme();
  const section = getSearchSectionName(t, source.type);
  const retryLabelParams = useMemo(() => ({ section }), [section]);

  return (
    <View style={[styles.container, sectionError.container]} testID='search-section-error'>
      <SearchNotice
        text={t(
          'search.sections.otherResultsAvailable.text',
          'Your other results are still available.',
        )}
        title={t('search.sections.failed.title', "Couldn't load {{ section }}", { section })}
        type='error'
      />
      {retry ? (
        <SearchRetryButton
          accessibilityLabelKey='search.sections.tryAgain.accessibilityLabel'
          accessibilityLabelParams={retryLabelParams}
          isRetrying={isRetrying}
          retry={retry}
          size='sm'
          style={styles.retryButton}
        />
      ) : null}
    </View>
  );
};

SearchSectionError.displayName = 'SearchSectionError{search.sectionError}';

const styles = StyleSheet.create({
  container: {
    gap: primitives.spacingSm,
    paddingHorizontal: primitives.spacingMd,
    paddingVertical: primitives.spacingSm,
  },
  retryButton: { alignSelf: 'flex-start' },
});
