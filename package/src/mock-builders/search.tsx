import type React from 'react';
import { useState } from 'react';
import { Text } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { SearchController, UnifiedSearch } from 'stream-chat';
import type {
  Channel,
  ChannelResponse,
  MessageResponse,
  SearchAllResponse,
  StreamChat,
  UserResponse,
} from 'stream-chat';

import { getOrCreateChannelApi } from './api/getOrCreateChannel';
import { useMockedApis } from './api/useMockedApis';
import { generateChannel } from './generator/channel';
import { getTestClientWithUser } from './mock';

import { Chat } from '../components/Chat/Chat';
import { ChatSearch, type ChatSearchProps } from '../components/Search/ChatSearch';
import { SearchExpandedSection } from '../components/Search/SearchSections/SearchExpandedSection';
import { SearchSections } from '../components/Search/SearchSections/SearchSections';
import { OverlayProvider } from '../contexts';
import { WithComponents } from '../contexts/componentsContext/ComponentsContext';
import type { ComponentOverrides } from '../contexts/componentsContext/ComponentsContext';

export const OWN_USER_ID = 'me';

export const buildUser = (id: string, name = id) => ({ id, name }) as unknown as UserResponse;

export const buildChannel = (
  id: string,
  { memberIds = [OWN_USER_ID, 'sam', 'kim'], name }: { memberIds?: string[]; name?: string } = {},
) =>
  ({
    cid: `messaging:${id}`,
    custom: name ? { name } : {},
    id,
    member_count: memberIds.length,
    members: memberIds.map((memberId) => ({ user: buildUser(memberId), user_id: memberId })),
    type: 'messaging',
  }) as unknown as ChannelResponse;

export const buildMessage = (
  id: string,
  text: string,
  {
    channel = buildChannel('team', { name: 'Team' }),
    ...overrides
  }: Partial<MessageResponse> & { channel?: ChannelResponse } = {},
) =>
  ({
    channel,
    cid: channel.cid,
    created_at: Date.UTC(2026, 0, 5) * 1e6,
    id,
    text,
    type: 'regular',
    user: buildUser('sam', 'Sam'),
    ...overrides,
  }) as unknown as MessageResponse;

/** A client with loaded channels. They load in turn, since every mocked query answers the last one. */
export const createSearchClient = async (channelIds: string[]) => {
  const client = await getTestClientWithUser(buildUser(OWN_USER_ID));
  const channels: Channel[] = [];
  for (const id of channelIds) {
    useMockedApis(client, [
      getOrCreateChannelApi(
        generateChannel({ channel: { cid: `messaging:${id}`, id }, id } as never),
      ),
    ]);
    const channel = client.channel('messaging', id);
    await channel.watch();
    channels.push(channel);
  }
  return { channels, client };
};

/** The answer of `/search/all`, with only the asked sections, as the server sends it. */
export const buildSearchAllResponse = (
  {
    channels = [],
    messages = [],
    users = [],
  }: { channels?: ChannelResponse[]; messages?: MessageResponse[]; users?: UserResponse[] },
  sections: Record<string, object> = {},
) => {
  const response = {
    channels: { channels: channels.map((channel) => ({ channel, members: channel.members })) },
    duration: '1ms',
    messages: { results: messages.map((message) => ({ message })) },
    users: { users },
  };
  return { ...response, ...sections } as unknown as SearchAllResponse & { metadata: never };
};

export const createUnifiedSearchController = (client: StreamChat) => {
  const { channels, messages, users } = new UnifiedSearch(client);
  return new SearchController({
    client,
    config: { keepSingleActiveSource: false },
    sources: [users, channels, messages],
  });
};

/** Search with a screen for "See all" on top of it, as a stack navigator keeps them. */
const SearchWithSeeAllScreen = (props: ChatSearchProps) => {
  const [sourceType, setSourceType] = useState<string>();
  return (
    <>
      <ChatSearch onSeeAllPress={(source) => setSourceType(source.type)} {...props} />
      {sourceType ? (
        <SearchExpandedSection
          onBackPress={() => setSourceType(undefined)}
          onChannelSelect={props.onChannelSelect}
          onStartChat={props.onStartChat}
          onThreadSelect={props.onThreadSelect}
          onUserSelect={props.onUserSelect}
          sourceType={sourceType}
        />
      ) : null}
    </>
  );
};

type RenderSearchOptions = ChatSearchProps & {
  client: StreamChat;
  accessibility?: React.ComponentProps<typeof OverlayProvider>['accessibility'];
  overrides?: ComponentOverrides;
  searchController?: SearchController;
};

export const buildSearch = ({
  accessibility,
  children = <Text>The channel list</Text>,
  client,
  overrides = {},
  searchController,
  ...props
}: RenderSearchOptions) => (
  <WithComponents overrides={overrides}>
    <OverlayProvider accessibility={accessibility}>
      <Chat client={client} searchController={searchController}>
        <SearchWithSeeAllScreen {...props}>{children}</SearchWithSeeAllScreen>
      </Chat>
    </OverlayProvider>
  </WithComponents>
);

export const renderSearch = (options: RenderSearchOptions) => render(buildSearch(options));

export const renderSections = (options: RenderSearchOptions) =>
  renderSearch({
    ...options,
    overrides: { SearchResults: SearchSections, ...options.overrides },
    searchController: options.searchController ?? createUnifiedSearchController(options.client),
  });

/** Lets the typing pause pass and the request settle. */
export const settle = (ms = 600) => act(() => jest.advanceTimersByTimeAsync(ms));

export const typeQuery = async (text: string) => {
  const input = screen.getByTestId('search-bar-input');
  fireEvent(input, 'focus', {});
  fireEvent.changeText(input, text);
  await settle();
};
