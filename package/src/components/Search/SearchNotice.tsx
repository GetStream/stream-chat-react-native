import React, { useMemo } from 'react';
import { I18nManager, StyleSheet, Text, View } from 'react-native';

import { useComponentsContext } from '../../contexts/componentsContext/ComponentsContext';
import { useTheme } from '../../contexts/themeContext/ThemeContext';
import { components, primitives } from '../../theme';

export type SearchNoticeProps = {
  title: string;
  /** Picks the colors and the icon. */
  type: 'error' | 'warning';
  /** Second line below the title. */
  text?: string;
};

/** A colored box with an icon, for an error or a warning. */
export const SearchNotice = ({ text, title, type }: SearchNoticeProps) => {
  const { icons } = useComponentsContext();
  const {
    theme: {
      search: { notice },
      semantics,
    },
  } = useTheme();
  const styles = useStyles();
  const isError = type === 'error';
  const Icon = isError ? icons.ExclamationCircleOutline : icons.Warning;

  return (
    <View
      accessibilityLiveRegion='polite'
      style={[
        styles.container,
        {
          backgroundColor: isError
            ? semantics.backgroundUtilityErrorSubtle
            : semantics.backgroundUtilityWarningSubtle,
        },
        notice.container,
      ]}
      testID={`search-notice-${type}`}
    >
      <Icon
        height={components.iconSizeMd}
        stroke={isError ? semantics.accentError : semantics.accentWarning}
        width={components.iconSizeMd}
      />
      <View style={[styles.content, notice.content]}>
        <Text style={[styles.title, notice.title]}>{title}</Text>
        {text ? <Text style={[styles.text, notice.text]}>{text}</Text> : null}
      </View>
    </View>
  );
};

SearchNotice.displayName = 'SearchNotice{search.notice}';

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(
    () =>
      StyleSheet.create({
        container: {
          alignItems: 'center',
          borderRadius: primitives.radiusMd,
          flexDirection: 'row',
          gap: primitives.spacingXs,
          minHeight: 46,
          paddingEnd: primitives.spacingXxs,
          paddingStart: primitives.spacingSm,
        },
        content: {
          flex: 1,
          gap: primitives.spacingXxxs,
          paddingEnd: primitives.spacingXs,
          paddingVertical: primitives.spacingSm,
        },
        text: {
          color: semantics.textSecondary,
          fontSize: primitives.typographyFontSizeXs,
          fontWeight: primitives.typographyFontWeightRegular,
          lineHeight: primitives.typographyLineHeightTight,
          writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
        },
        title: {
          color: semantics.textPrimary,
          fontSize: primitives.typographyFontSizeXs,
          fontWeight: primitives.typographyFontWeightSemiBold,
          lineHeight: primitives.typographyLineHeightTight,
          writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
        },
      }),
    [semantics],
  );
};
