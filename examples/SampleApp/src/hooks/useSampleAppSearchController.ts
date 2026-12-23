import { useEffect, useMemo } from 'react';

import {
  ChannelSearchSource,
  MessageSearchSource,
  SearchController,
  UnifiedSearch,
  UserSearchSource,
} from 'stream-chat';
import type { StreamChat } from 'stream-chat';

import type { SearchImplementationConfigItem } from '../components/SecretMenu';

const createSearchController = (
  client: StreamChat,
  searchImplementation: SearchImplementationConfigItem['id'],
) => {
  if (searchImplementation === 'sources') {
    const options = { resetOnNewSearchQuery: false };
    return new SearchController({
      client,
      sources: [
        new ChannelSearchSource(client, options),
        new UserSearchSource(client, options),
        new MessageSearchSource(client, options),
      ],
    });
  }
  if (searchImplementation === 'unified') {
    const { channels, messages, users } = new UnifiedSearch(client, {
      channelsMatchMemberNames: true,
    });
    return new SearchController({
      client,
      config: { keepSingleActiveSource: false },
      sources: [users, channels, messages],
    });
  }
  return undefined;
};

/** The search controller for the search picked in the secret menu, `undefined` for the SDK's own. */
export const useSampleAppSearchController = (
  client: StreamChat,
  searchImplementation: SearchImplementationConfigItem['id'],
) => {
  const searchController = useMemo(
    () => createSearchController(client, searchImplementation),
    [client, searchImplementation],
  );

  useEffect(() => {
    if (!searchController) return;
    searchController.registerSubscriptions();
    return () => searchController.dispose();
  }, [searchController]);

  return searchController;
};
