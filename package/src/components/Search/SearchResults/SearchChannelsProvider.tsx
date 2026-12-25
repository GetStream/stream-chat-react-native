import type { PropsWithChildren } from 'react';
import { useMemo } from 'react';

import { DEFAULT_CHANNEL_ROW_SETTINGS } from '../../../contexts/channelsContext/channelRowDefaults';
import { SearchChannelsContext } from '../../../contexts/searchContext/SearchChannelsContext';
import { useOpenChannelSearchResult } from '../hooks/useOpenChannelSearchResult';

/** Lets the rows of the channel list render inside search results, without their swipe actions. */
export const SearchChannelsProvider = ({ children }: PropsWithChildren) => {
  const onSelect = useOpenChannelSearchResult();
  const searchChannelsContext = useMemo(
    () => ({ ...DEFAULT_CHANNEL_ROW_SETTINGS, onSelect, swipeActionsEnabled: false }),
    [onSelect],
  );

  return (
    <SearchChannelsContext.Provider value={searchChannelsContext}>
      {children}
    </SearchChannelsContext.Provider>
  );
};
