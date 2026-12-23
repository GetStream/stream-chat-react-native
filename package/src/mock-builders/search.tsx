import React from 'react';
import { Text } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { Channel, SearchController, StreamChat, UserResponse } from 'stream-chat';

import { getOrCreateChannelApi } from './api/getOrCreateChannel';
import { useMockedApis } from './api/useMockedApis';
import { generateChannel } from './generator/channel';
import { getTestClientWithUser } from './mock';

import { Chat } from '../components/Chat/Chat';
import { ChatSearch, type ChatSearchProps } from '../components/Search/ChatSearch';
import { OverlayProvider } from '../contexts';
import { WithComponents } from '../contexts/componentsContext/ComponentsContext';
import type { ComponentOverrides } from '../contexts/componentsContext/ComponentsContext';

export const OWN_USER_ID = 'me';

export const buildUser = (id: string, name = id) => ({ id, name }) as unknown as UserResponse;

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
        <ChatSearch {...props}>{children}</ChatSearch>
      </Chat>
    </OverlayProvider>
  </WithComponents>
);

export const renderSearch = (options: RenderSearchOptions) => render(buildSearch(options));

/** Lets the typing pause pass and the request settle. */
export const settle = (ms = 600) => act(() => jest.advanceTimersByTimeAsync(ms));

export const typeQuery = async (text: string) => {
  const input = screen.getByTestId('search-bar-input');
  fireEvent(input, 'focus', {});
  fireEvent.changeText(input, text);
  await settle();
};
