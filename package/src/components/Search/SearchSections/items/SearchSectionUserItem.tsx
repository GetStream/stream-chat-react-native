import React, { useMemo } from 'react';
import { I18nManager, Pressable, StyleSheet, Text, View } from 'react-native';

import type { UserResponse } from 'stream-chat';

import { useChatContext } from '../../../../contexts/chatContext/ChatContext';
import { useTheme } from '../../../../contexts/themeContext/ThemeContext';
import { useStableCallback } from '../../../../hooks/useStableCallback';
import { primitives } from '../../../../theme';
import { UserAvatar } from '../../../ui/Avatar/UserAvatar';
import { useOpenUserSearchResult } from '../../hooks/useOpenUserSearchResult';
import { SearchHighlightedText } from '../../SearchHighlightedText';

export type SearchSectionUserItemProps = {
  /** The found user. */
  item: UserResponse;
  /**
   * Returns the second line of the row, or nothing for a single line. Defaults to "@" and the
   * user's name.
   *
   * @param user The found user.
   * @returns The second line.
   */
  getSubtitle?: (user: UserResponse) => string | undefined;
};

const defaultGetSubtitle = ({ name }: UserResponse) => (name ? `@${name}` : undefined);

/** A found user. Pressing it opens the direct chat with them. The own user can't be pressed. */
export const SearchSectionUserItem = React.memo(
  ({ getSubtitle = defaultGetSubtitle, item }: SearchSectionUserItemProps) => {
    const {
      theme: {
        search: { userItem },
      },
    } = useTheme();
    const { client } = useChatContext();
    const styles = useStyles();
    const openUserResult = useOpenUserSearchResult('SearchSectionUserItem');
    const onPress = useStableCallback(() => openUserResult(item));
    const name = item.name || item.id;
    const subtitle = getSubtitle(item);

    return (
      <Pressable
        accessibilityLabel={subtitle ? `${name}, ${subtitle}` : name}
        accessibilityRole='button'
        disabled={item.id === client.userId}
        onPress={onPress}
        style={[styles.wrapper, userItem.wrapper]}
        testID='search-section-user-item'
      >
        {({ pressed }) => (
          <View
            style={[styles.container, pressed ? styles.pressed : undefined, userItem.container]}
          >
            <UserAvatar showOnlineIndicator={item.online} size='md' user={item} />
            <View style={[styles.content, userItem.content]}>
              <Text numberOfLines={1} style={[styles.name, userItem.name]}>
                <SearchHighlightedText matchesWordStart text={name} />
              </Text>
              {subtitle ? (
                <Text numberOfLines={1} style={[styles.subtitle, userItem.subtitle]}>
                  <SearchHighlightedText matchesWordStart text={subtitle} />
                </Text>
              ) : null}
            </View>
          </View>
        )}
      </Pressable>
    );
  },
);

SearchSectionUserItem.displayName = 'SearchSectionUserItem{search.userItem}';

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(() => {
    const writingDirection = I18nManager.isRTL ? 'rtl' : 'ltr';
    return StyleSheet.create({
      container: {
        alignItems: 'center',
        borderRadius: primitives.radiusLg,
        flexDirection: 'row',
        gap: primitives.spacingSm,
        minHeight: 48,
        paddingHorizontal: primitives.spacingSm,
        paddingVertical: primitives.spacingXs,
      },
      content: { flex: 1 },
      name: {
        color: semantics.textPrimary,
        fontSize: primitives.typographyFontSizeMd,
        fontWeight: primitives.typographyFontWeightRegular,
        lineHeight: primitives.typographyLineHeightNormal,
        writingDirection,
      },
      pressed: { backgroundColor: semantics.backgroundUtilityPressed },
      subtitle: {
        color: semantics.textTertiary,
        fontSize: primitives.typographyFontSizeXs,
        fontWeight: primitives.typographyFontWeightRegular,
        lineHeight: primitives.typographyLineHeightTight,
        writingDirection,
      },
      wrapper: { paddingHorizontal: primitives.spacingXxs },
    });
  }, [semantics]);
};
