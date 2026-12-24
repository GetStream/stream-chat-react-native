import React from 'react';

import type { ChannelsContextValue } from '../channelsContext/ChannelsContext';

export type SearchChannelsContextValue = Pick<
  ChannelsContextValue,
  | 'maxUnreadCount'
  | 'mutedStatusPosition'
  | 'onSelect'
  | 'pinnedStatusPosition'
  | 'swipeActionsEnabled'
>;

/** What `useChannelsContext` returns to the channel rows of the search results. */
export const SearchChannelsContext = React.createContext<SearchChannelsContextValue | undefined>(
  undefined,
);
