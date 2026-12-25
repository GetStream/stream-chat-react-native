import React, { useMemo } from 'react';
import { I18nManager, Pressable, StyleSheet, Text, View } from 'react-native';

import type { SearchSource } from 'stream-chat';

import { useA11yLabel } from '../../../a11y/hooks/useA11yLabel';
import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import { primitives } from '../../../theme';
import { getSearchSectionName, getSearchSectionTitle } from '../utils/sectionLabels';

export type SearchSectionHeaderProps = {
  source: SearchSource;
  /** Opens every result of the source. "See all" only shows when it is set. */
  onSeeAllPress?: () => void;
};

/** The title of a section, with "See all" when it has more results than it shows. */
export const SearchSectionHeader = ({ onSeeAllPress, source }: SearchSectionHeaderProps) => {
  const { t } = useTranslationContext();
  const {
    theme: {
      search: { sectionHeader },
    },
  } = useTheme();
  const styles = useStyles();
  const name = getSearchSectionName(t, source.type);
  const seeAllLabelParams = useMemo(() => ({ section: name }), [name]);
  const seeAllLabel = useA11yLabel('search.sections.seeAll.accessibilityLabel', seeAllLabelParams);

  return (
    <View style={[styles.container, sectionHeader.container]} testID='search-section-header'>
      <Text accessibilityRole='header' style={[styles.title, sectionHeader.title]}>
        {getSearchSectionTitle(t, source.type)}
      </Text>
      {onSeeAllPress ? (
        <Pressable
          accessibilityLabel={seeAllLabel}
          accessibilityRole='button'
          hitSlop={primitives.spacingSm}
          onPress={onSeeAllPress}
          testID={`search-see-all-${source.type}`}
        >
          <Text style={[styles.seeAll, sectionHeader.seeAll]}>
            {t('search.sections.seeAll.label', 'See all')}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
};

SearchSectionHeader.displayName = 'SearchSectionHeader{search.sectionHeader}';

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(
    () =>
      StyleSheet.create({
        container: {
          alignItems: 'center',
          backgroundColor: semantics.backgroundCoreSurfaceSubtle,
          flexDirection: 'row',
          gap: primitives.spacingMd,
          justifyContent: 'space-between',
          paddingHorizontal: primitives.spacingMd,
          paddingVertical: primitives.spacingXs,
        },
        seeAll: {
          color: semantics.textLink,
          fontSize: primitives.typographyFontSizeSm,
          fontWeight: primitives.typographyFontWeightSemiBold,
          lineHeight: primitives.typographyLineHeightNormal,
        },
        title: {
          color: semantics.chatTextSystem,
          flexShrink: 1,
          fontSize: primitives.typographyFontSizeSm,
          fontWeight: primitives.typographyFontWeightSemiBold,
          lineHeight: primitives.typographyLineHeightNormal,
          writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
        },
      }),
    [semantics],
  );
};
