import React, { PropsWithChildren, useEffect, useMemo, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';

import Animated from 'react-native-reanimated';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { Channel, SearchControllerState } from 'stream-chat';

import { useChatContext } from '../../contexts/chatContext/ChatContext';
import { useComponentsContext } from '../../contexts/componentsContext/ComponentsContext';
import { SearchProvider } from '../../contexts/searchContext/SearchContext';
import { useTheme } from '../../contexts/themeContext/ThemeContext';
import { useStableCallback } from '../../hooks/useStableCallback';
import { transitions } from '../../utils/animations/transitions';
import { generateRandomId } from '../../utils/utils';
import { getNotificationTargetTag } from '../Notifications/notificationTarget';
import { NotificationTargetProvider } from '../Notifications/NotificationTargetContext';
import type { InputProps } from '../ui/Input/Input';

const SEARCH_NOTIFICATION_TAG = getNotificationTargetTag('search');

const searchControllerStateSelector = ({ isActive, searchQuery }: SearchControllerState) => ({
  hasSearchQuery: !!searchQuery,
  isActive,
});

export type ChatSearchProps = PropsWithChildren<{
  /** Disables the search field. Defaults to false. */
  disabled?: boolean;
  /**
   * Whether the Android back button closes search. Pass whether the screen is focused, so search
   * does not take the button from a screen above it. Defaults to false.
   */
  handleHardwareBackPress?: boolean;
  /** Props for the search field. */
  inputProps?: Partial<Omit<InputProps, 'onChangeText' | 'value'>>;
  /** Called when a result opens a channel. Navigate to the channel here. */
  onChannelSelect?: (channel: Channel) => void;
  /** Placeholder of the search field. Defaults to the translated "Search". */
  placeholder?: string;
}>;

/**
 * The search field and the results of the `searchController` of `Chat`. Children, such as a
 * `ChannelList`, stay mounted below the field and are covered by the results once text is typed.
 */
export const ChatSearch = ({
  children,
  disabled,
  handleHardwareBackPress = false,
  inputProps,
  onChannelSelect,
  placeholder,
}: ChatSearchProps) => {
  const { client, searchController } = useChatContext();
  const { NotificationList, SearchBar, SearchResults } = useComponentsContext();
  const {
    theme: { search, semantics },
  } = useTheme();
  const [notificationHostId] = useState(() => `search:${generateRandomId()}`);

  const { hasSearchQuery, isActive } = useStateStore(
    searchController.state,
    searchControllerStateSelector,
  );

  const isSearching = isActive && hasSearchQuery;

  useEffect(() => {
    if (isActive) return;
    client.notifications.notifications
      .filter(({ tags }) => tags?.some((tag) => tag.startsWith(SEARCH_NOTIFICATION_TAG)))
      .forEach(({ id }) => client.notifications.remove(id));
  }, [client, isActive]);

  useEffect(() => {
    if (!handleHardwareBackPress || !isActive) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      searchController.exit();
      return true;
    });
    return () => subscription.remove();
  }, [handleHardwareBackPress, isActive, searchController]);

  const handleChannelSelect = useStableCallback((channel: Channel) => onChannelSelect?.(channel));

  const searchContext = useMemo(
    () => ({
      onChannelSelect: handleChannelSelect,
      searchController,
    }),
    [handleChannelSelect, searchController],
  );

  const hasChildren = React.Children.count(children) > 0;
  const showsResults = isSearching || (isActive && !hasChildren);

  return (
    <SearchProvider value={searchContext}>
      <View style={[styles.container, search.container]} testID='search'>
        <SearchBar disabled={disabled} inputProps={inputProps} placeholder={placeholder} />
        <View style={styles.content}>
          {hasChildren ? (
            <View
              accessibilityElementsHidden={showsResults}
              // Adding or removing its native view would cancel the exiting animation of the results.
              collapsable={false}
              importantForAccessibility={showsResults ? 'no-hide-descendants' : 'auto'}
              style={styles.content}
              testID='search-children'
            >
              {children}
            </View>
          ) : null}
          {showsResults ? (
            <Animated.View
              entering={transitions.fadeIn200}
              exiting={transitions.fadeOut200}
              style={[
                StyleSheet.absoluteFill,
                { backgroundColor: semantics.backgroundCoreApp },
                search.resultsContainer,
              ]}
            >
              <NotificationTargetProvider hostId={notificationHostId} panel='search'>
                <SearchResults />
              </NotificationTargetProvider>
            </Animated.View>
          ) : null}
        </View>
        {isActive ? (
          <NotificationTargetProvider hostId={notificationHostId} panel='search'>
            <NotificationList />
          </NotificationTargetProvider>
        ) : null}
      </View>
    </SearchProvider>
  );
};

ChatSearch.displayName = 'ChatSearch{search}';

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1 },
});
