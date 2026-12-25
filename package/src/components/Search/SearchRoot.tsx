import type { PropsWithChildren } from 'react';
import { useEffect, useMemo } from 'react';
import { BackHandler, Keyboard } from 'react-native';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type {
  Channel,
  SearchControllerState,
  SearchSource,
  Thread,
  UserResponse,
} from 'stream-chat';

import { cancelSearchResultOpen } from './hooks/useSearchResultOpenFeedback';
import type { SearchedMessage } from './types';

import { useChatContext } from '../../contexts/chatContext/ChatContext';
import { SearchProvider } from '../../contexts/searchContext/SearchContext';
import { useStableCallback } from '../../hooks/useStableCallback';
import { getNotificationTargetTag } from '../Notifications/notificationTarget';

const SEARCH_NOTIFICATION_TAG = getNotificationTargetTag('search');

const isActiveSelector = ({ isActive }: SearchControllerState) => ({ isActive });

export type SearchResultSelectOptions = {
  /** The selected message, when a message result was selected. The list jumps to it by itself. */
  message?: SearchedMessage;
};

export type SearchRootProps = PropsWithChildren<{
  /**
   * Whether the Android back button closes search. Pass whether the screen is focused, so search
   * does not take the button from a screen above it. Defaults to false.
   */
  handleHardwareBackPress?: boolean;
  /** Called when a result opens a channel. Navigate to the channel here. */
  onChannelSelect?: (channel: Channel, options?: SearchResultSelectOptions) => void;
  /**
   * Called when "See all" of a section is pressed. Navigate to a screen with `SearchExpandedSection`
   * here. Sections have no "See all" without it.
   */
  onSeeAllPress?: (source: SearchSource) => void;
  /**
   * Called when a user without a direct chat is selected. Start the chat here, for example on a
   * screen that creates it with the first message. Search never creates one. Set it when users are
   * searched.
   */
  onStartChat?: (user: UserResponse) => void;
  /** Called when a message result opens a thread. Navigate to the thread here. */
  onThreadSelect?: (thread: Thread, options?: SearchResultSelectOptions) => void;
  /**
   * Called when a user is selected, instead of the default: the direct chat with the user is looked
   * up and opened with `onChannelSelect`, or `onStartChat` is called when there is none.
   */
  onUserSelect?: (user: UserResponse) => void;
}>;

/**
 * Provides the `searchController` of `Chat` and the callbacks to a `SearchBar` and a `SearchContent`.
 * It has no layout, so they can be placed anywhere inside it. `ChatSearch` is the ready-made layout.
 */
export const SearchRoot = ({
  children,
  handleHardwareBackPress = false,
  onChannelSelect,
  onSeeAllPress,
  onStartChat,
  onThreadSelect,
  onUserSelect,
}: SearchRootProps) => {
  const { client, searchController } = useChatContext();
  const { isActive } = useStateStore(searchController.state, isActiveSelector);

  useEffect(() => {
    if (isActive) return;
    client.notifications.notifications
      .filter(({ tags }) => tags?.some((tag) => tag.startsWith(SEARCH_NOTIFICATION_TAG)))
      .forEach(({ id }) => client.notifications.remove(id));
  }, [client, isActive]);

  useEffect(() => () => cancelSearchResultOpen(client), [client]);

  useEffect(() => {
    if (!handleHardwareBackPress || !isActive) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      searchController.exit();
      return true;
    });
    return () => subscription.remove();
  }, [handleHardwareBackPress, isActive, searchController]);

  const handleChannelSelect = useStableCallback(
    (channel: Channel, options?: SearchResultSelectOptions) => onChannelSelect?.(channel, options),
  );
  const handleThreadSelect = useStableCallback(
    (thread: Thread, options?: SearchResultSelectOptions) => onThreadSelect?.(thread, options),
  );
  const handleStartChat = useStableCallback((user: UserResponse) => {
    if (!onStartChat) {
      console.warn('Search found no direct chat with the user. Set onStartChat to start one.');
      return;
    }
    onStartChat(user);
  });
  const handleUserSelect = useStableCallback((user: UserResponse) => onUserSelect?.(user));
  const hasUserSelect = !!onUserSelect;
  const handleSeeAllPress = useStableCallback((source: SearchSource) => {
    Keyboard.dismiss();
    cancelSearchResultOpen(client);
    onSeeAllPress?.(source);
  });
  const hasSeeAll = !!onSeeAllPress;

  const searchContext = useMemo(
    () => ({
      onChannelSelect: handleChannelSelect,
      onSeeAllPress: hasSeeAll ? handleSeeAllPress : undefined,
      onStartChat: handleStartChat,
      onThreadSelect: handleThreadSelect,
      onUserSelect: hasUserSelect ? handleUserSelect : undefined,
      searchController,
    }),
    [
      handleChannelSelect,
      handleSeeAllPress,
      handleStartChat,
      handleThreadSelect,
      handleUserSelect,
      hasSeeAll,
      hasUserSelect,
      searchController,
    ],
  );

  return <SearchProvider value={searchContext}>{children}</SearchProvider>;
};
