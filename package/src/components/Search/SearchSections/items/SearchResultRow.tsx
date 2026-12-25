import type { PropsWithChildren } from 'react';
import type React from 'react';
import { useMemo } from 'react';
import type { TextStyle, ViewStyle } from 'react-native';
import { I18nManager, Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '../../../../contexts/themeContext/ThemeContext';
import { primitives } from '../../../../theme';

export type SearchResultRowProps = PropsWithChildren<{
  accessibilityLabel: string;
  avatar: React.ReactNode;
  onPress: () => void;
  testID: string;
}>;

/** The layout of a channel and a message row. */
export const SearchResultRow = ({
  accessibilityLabel,
  avatar,
  children,
  onPress,
  testID,
}: SearchResultRowProps) => {
  const styles = useSearchResultRowStyles();

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole='button'
      onPress={onPress}
      style={({ pressed }) => [styles.container, pressed ? styles.pressed : undefined]}
      testID={testID}
    >
      {avatar}
      <View style={styles.content}>{children}</View>
    </Pressable>
  );
};

SearchResultRow.displayName = 'SearchResultRow{search.resultItem}';

// Declared because the emitted types cannot name the inferred ones.
type SearchResultRowStyles = {
  channelName: TextStyle;
  container: ViewStyle;
  content: ViewStyle;
  match: TextStyle;
  pressed: ViewStyle;
  subtitle: TextStyle;
  timestamp: TextStyle;
  title: TextStyle;
  titleRow: ViewStyle;
};

export const useSearchResultRowStyles = (): SearchResultRowStyles => {
  const {
    theme: {
      search: { resultItem },
      semantics,
    },
  } = useTheme();
  return useMemo(() => {
    const writingDirection = I18nManager.isRTL ? 'rtl' : 'ltr';
    return StyleSheet.create({
      channelName: {
        color: semantics.textSecondary,
        fontWeight: primitives.typographyFontWeightRegular,
        ...resultItem.channelName,
      },
      container: {
        borderBottomColor: semantics.borderCoreSubtle,
        borderBottomWidth: 1,
        flexDirection: 'row',
        gap: primitives.spacingMd,
        padding: primitives.spacingMd,
        ...resultItem.container,
      },
      content: {
        flex: 1,
        gap: primitives.spacingXxs,
        paddingVertical: primitives.spacingXxxs,
        ...resultItem.content,
      },
      match: { fontWeight: primitives.typographyFontWeightSemiBold },
      pressed: { backgroundColor: semantics.backgroundUtilityPressed },
      subtitle: {
        color: semantics.textSecondary,
        fontSize: primitives.typographyFontSizeSm,
        fontWeight: primitives.typographyFontWeightRegular,
        lineHeight: primitives.typographyLineHeightNormal,
        writingDirection,
        ...resultItem.subtitle,
      },
      timestamp: {
        color: semantics.textTertiary,
        fontSize: primitives.typographyFontSizeSm,
        fontWeight: primitives.typographyFontWeightRegular,
        lineHeight: primitives.typographyLineHeightNormal,
        ...resultItem.timestamp,
      },
      title: {
        color: semantics.textPrimary,
        flex: 1,
        fontSize: primitives.typographyFontSizeMd,
        fontWeight: primitives.typographyFontWeightSemiBold,
        lineHeight: primitives.typographyLineHeightNormal,
        writingDirection,
        ...resultItem.title,
      },
      titleRow: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: primitives.spacingMd,
        ...resultItem.titleRow,
      },
    });
  }, [resultItem, semantics]);
};
