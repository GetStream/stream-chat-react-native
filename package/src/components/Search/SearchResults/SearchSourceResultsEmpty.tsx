import React, { useMemo } from 'react';
import { I18nManager, StyleSheet, Text, View } from 'react-native';

import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import { components, primitives } from '../../../theme';

/** A source that found nothing. */
export const SearchSourceResultsEmpty = () => {
  const { icons } = useComponentsContext();
  const { t } = useTranslationContext();
  const {
    theme: {
      search: { emptyResults },
      semantics,
    },
  } = useTheme();
  const styles = useStyles();

  return (
    <View style={[styles.container, emptyResults.container]} testID='search-source-results-empty'>
      <icons.Search
        height={components.iconSizeLg}
        stroke={semantics.textTertiary}
        width={components.iconSizeLg}
      />
      <Text style={[styles.text, emptyResults.text]}>
        {t('search.sourceResults.empty.text', 'No results found')}
      </Text>
    </View>
  );
};

SearchSourceResultsEmpty.displayName = 'SearchSourceResultsEmpty{search.emptyResults}';

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(
    () =>
      StyleSheet.create({
        container: {
          alignItems: 'center',
          flex: 1,
          gap: primitives.spacingSm,
          justifyContent: 'center',
          paddingHorizontal: primitives.spacingMd,
          paddingVertical: primitives.spacing3xl,
        },
        text: {
          color: semantics.textSecondary,
          fontSize: primitives.typographyFontSizeMd,
          fontWeight: primitives.typographyFontWeightRegular,
          lineHeight: primitives.typographyLineHeightNormal,
          textAlign: 'center',
          writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
        },
      }),
    [semantics],
  );
};
