import React, { useCallback, useMemo } from 'react';
import { I18nManager, StyleSheet, Text, View } from 'react-native';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { SearchControllerState, SearchSource } from 'stream-chat';

import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { useSearchContext } from '../../../contexts/searchContext/SearchContext';
import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import type { IconProps } from '../../../icons/utils/base';
import { components, primitives } from '../../../theme';
import { Button } from '../../ui/Button/Button';
import { getSearchSectionTitle } from '../utils/sectionLabels';

const searchQuerySelector = ({ searchQuery }: SearchControllerState) => ({ searchQuery });

export type SearchExpandedSectionHeaderProps = {
  source: SearchSource;
  /** Leaves the screen. The back button only shows when it is set. */
  onBackPress?: () => void;
};

/** The header of "See all": the source, the searched text and a back button. */
export const SearchExpandedSectionHeader = ({
  onBackPress,
  source,
}: SearchExpandedSectionHeaderProps) => {
  const { icons } = useComponentsContext();
  const { t } = useTranslationContext();
  const { searchController } = useSearchContext();
  const {
    theme: {
      search: { expandedSectionHeader },
      semantics,
    },
  } = useTheme();
  const styles = useStyles();
  const { searchQuery } = useStateStore(searchController.state, searchQuerySelector);
  const BackIcon = useCallback(
    (props: IconProps) => <icons.ChevronLeft {...props} stroke={semantics.textSecondary} />,
    [icons, semantics.textSecondary],
  );

  return (
    <View
      style={[styles.container, expandedSectionHeader.container]}
      testID='search-expanded-section-header'
    >
      <View style={styles.side}>
        {onBackPress ? (
          <Button
            accessibilityLabelKey='search.sections.back.accessibilityLabel'
            hitSlop={primitives.spacingXxs}
            iconOnly
            LeadingIcon={BackIcon}
            onPress={onBackPress}
            size='md'
            testID='search-back-button'
            type='ghost'
            variant='secondary'
          />
        ) : null}
      </View>
      <View style={[styles.heading, expandedSectionHeader.heading]}>
        <Text
          accessibilityRole='header'
          numberOfLines={1}
          style={[styles.title, expandedSectionHeader.title]}
        >
          {getSearchSectionTitle(t, source.type)}
        </Text>
        <Text numberOfLines={1} style={[styles.subtitle, expandedSectionHeader.subtitle]}>
          {t('search.sections.resultsFor.text', 'Results for "{{ searchQuery }}"', { searchQuery })}
        </Text>
      </View>
      <View style={styles.side} />
    </View>
  );
};

SearchExpandedSectionHeader.displayName =
  'SearchExpandedSectionHeader{search.expandedSectionHeader}';

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(
    () =>
      StyleSheet.create({
        container: {
          alignItems: 'center',
          backgroundColor: semantics.backgroundCoreElevation1,
          borderBottomColor: semantics.borderCoreSubtle,
          borderBottomWidth: 1,
          flexDirection: 'row',
          gap: primitives.spacingXs,
          padding: primitives.spacingSm,
        },
        heading: {
          alignItems: 'center',
          flex: 1,
          gap: primitives.spacingXxs,
          paddingVertical: primitives.spacingXxxs,
        },
        side: {
          alignItems: 'center',
          height: components.buttonHitTargetMinHeight,
          justifyContent: 'center',
          width: components.buttonHitTargetMinWidth,
        },
        subtitle: {
          color: semantics.textSecondary,
          fontSize: primitives.typographyFontSizeSm,
          fontWeight: primitives.typographyFontWeightRegular,
          lineHeight: primitives.typographyLineHeightNormal,
          writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
        },
        title: {
          color: semantics.textPrimary,
          fontSize: primitives.typographyFontSizeMd,
          fontWeight: primitives.typographyFontWeightSemiBold,
          lineHeight: primitives.typographyLineHeightNormal,
          writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
        },
      }),
    [semantics],
  );
};
