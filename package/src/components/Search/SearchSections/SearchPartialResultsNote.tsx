import React, { useMemo } from 'react';
import { I18nManager, StyleSheet, Text } from 'react-native';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { SearchSource, SearchSourceState } from 'stream-chat';

import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import { primitives } from '../../../theme';

const hasWarningSelector = ({ lastQueryWarning }: SearchSourceState) => ({
  hasWarning: !!lastQueryWarning,
});

export type SearchPartialResultsNoteProps = {
  source: SearchSource;
};

/** Says that only the most recent channels were searched, when the server reports it. */
export const SearchPartialResultsNote = ({ source }: SearchPartialResultsNoteProps) => {
  const { t } = useTranslationContext();
  const styles = useStyles();
  const { hasWarning } = useStateStore(source.state, hasWarningSelector);
  if (!hasWarning) return null;
  return (
    <Text style={styles.text} testID='search-partial-results-note'>
      {t(
        'search.sections.partialResults.text',
        'Only your most recent conversations were searched.',
      )}
    </Text>
  );
};

SearchPartialResultsNote.displayName = 'SearchPartialResultsNote{search.partialResultsNote}';

const useStyles = () => {
  const {
    theme: {
      search: { partialResultsNote },
      semantics,
    },
  } = useTheme();
  return useMemo(
    () =>
      StyleSheet.create({
        text: {
          color: semantics.textSecondary,
          fontSize: primitives.typographyFontSizeXs,
          fontWeight: primitives.typographyFontWeightRegular,
          lineHeight: primitives.typographyLineHeightTight,
          paddingHorizontal: primitives.spacingMd,
          paddingVertical: primitives.spacingXs,
          writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
          ...partialResultsNote.text,
        },
      }),
    [partialResultsNote, semantics],
  );
};
