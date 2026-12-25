import type { ChannelsContextValue } from './ChannelsContext';

/** The settings of a channel row, shared by the channel list and the search results. */
export const DEFAULT_CHANNEL_ROW_SETTINGS = {
  maxUnreadCount: 255,
  mutedStatusPosition: 'inlineTitle',
  pinnedStatusPosition: 'inlineTitle',
  swipeActionsEnabled: true,
} as const satisfies Partial<ChannelsContextValue>;
