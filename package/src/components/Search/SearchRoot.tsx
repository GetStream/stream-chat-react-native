import React, { PropsWithChildren, useEffect, useMemo } from 'react';
import { BackHandler } from 'react-native';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { Channel, SearchControllerState } from 'stream-chat';

import { useChatContext } from '../../contexts/chatContext/ChatContext';
import { SearchProvider } from '../../contexts/searchContext/SearchContext';
import { useStableCallback } from '../../hooks/useStableCallback';
import { getNotificationTargetTag } from '../Notifications/notificationTarget';

const SEARCH_NOTIFICATION_TAG = getNotificationTargetTag('search');

const isActiveSelector = ({ isActive }: SearchControllerState) => ({ isActive });

export type SearchRootProps = PropsWithChildren<{
  /**
   * Whether the Android back button closes search. Pass whether the screen is focused, so search
   * does not take the button from a screen above it. Defaults to false.
   */
  handleHardwareBackPress?: boolean;
  /** Called when a result opens a channel. Navigate to the channel here. */
  onChannelSelect?: (channel: Channel) => void;
}>;

/**
 * Provides the `searchController` of `Chat` and the callbacks to a `SearchBar` and a `SearchContent`.
 * It has no layout, so they can be placed anywhere inside it. `ChatSearch` is the ready-made layout.
 */
export const SearchRoot = ({
  children,
  handleHardwareBackPress = false,
  onChannelSelect,
}: SearchRootProps) => {
  const { client, searchController } = useChatContext();
  const { isActive } = useStateStore(searchController.state, isActiveSelector);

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

  return <SearchProvider value={searchContext}>{children}</SearchProvider>;
};
