import React from 'react';
import { Text } from 'react-native';

import { act, cleanup, fireEvent, screen } from '@testing-library/react-native';
import { SearchController, UserSearchSource } from 'stream-chat';
import type { Channel, StreamChat } from 'stream-chat';

import { getOrCreateChannelApi } from '../../../mock-builders/api/getOrCreateChannel';
import { useMockedApis } from '../../../mock-builders/api/useMockedApis';
import { generateChannelResponse } from '../../../mock-builders/generator/channel';
import { generateMember } from '../../../mock-builders/generator/member';
import {
  buildUser,
  createSearchClient,
  OWN_USER_ID,
  renderSearch,
  settle,
  typeQuery,
} from '../../../mock-builders/search';
import { useOpenUserSearchResult } from '../hooks/useOpenUserSearchResult';

const networkError = () => Object.assign(new Error('Network Error'), { isAxiosError: true });

const notificationMessages = (client: StreamChat) =>
  client.notifications.notifications.map(({ message }) => message);

describe('opening a user search result', () => {
  let client: StreamChat;
  let directChat: Channel;
  let queryChannels: jest.SpyInstance;
  let createChannel: jest.SpyInstance;

  beforeEach(async () => {
    ({
      channels: [directChat],
      client,
    } = await createSearchClient(['ana-and-me']));
    queryChannels = jest.spyOn(client, 'queryChannelsAndHydrate').mockResolvedValue([directChat]);
    createChannel = jest.spyOn(client, 'channel');
    jest.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  const searchPeople = async (
    options: Partial<Parameters<typeof renderSearch>[0]> = {},
    source = new UserSearchSource(client),
  ) => {
    jest
      .spyOn(client, 'queryUsers')
      .mockResolvedValue({ users: [buildUser('ana', 'Ana'), buildUser('bob', 'Bob')] } as never);
    const searchController = new SearchController({ client, sources: [source] });
    renderSearch({ client, searchController, ...options });
    await settle();
    await typeQuery('a');
    return screen.getAllByTestId('search-section-user-item');
  };

  it('looks up the direct chat and opens it, without creating a channel', async () => {
    const ingestChannel = jest.spyOn(client.channelManager, 'ingestChannel');
    const onChannelSelect = jest.fn();
    const onStartChat = jest.fn();
    const [ana] = await searchPeople({ onChannelSelect, onStartChat });
    fireEvent.press(ana);
    await settle(0);
    expect(queryChannels).toHaveBeenCalledTimes(1);
    expect(queryChannels.mock.calls[0][0]).toMatchObject({
      filter_conditions: { distinct: { $eq: true }, members: { $eq: [OWN_USER_ID, 'ana'] } },
      limit: 1,
    });
    expect(onChannelSelect).toHaveBeenCalledTimes(1);
    expect(onChannelSelect.mock.calls[0][0]).toBe(directChat);
    expect(ingestChannel).toHaveBeenCalledWith(directChat);
    expect(onStartChat).not.toHaveBeenCalled();
    expect(createChannel).not.toHaveBeenCalled();
  });

  describe('with chats that are already loaded', () => {
    const loadChat = async (memberIds: string[], id = '!members-loaded') => {
      useMockedApis(client, [
        getOrCreateChannelApi(
          generateChannelResponse({
            id,
            members: memberIds.map((userId) => generateMember({ user: buildUser(userId) })),
          } as never),
        ),
      ]);
      const chat = client.channel('messaging', id);
      await chat.watch();
      createChannel.mockClear();
      return chat;
    };

    const pressAna = async () => {
      const onChannelSelect = jest.fn();
      const [ana] = await searchPeople({ onChannelSelect });
      fireEvent.press(ana);
      await settle(0);
      return onChannelSelect.mock.calls[0][0];
    };

    it('opens the loaded direct chat without a request', async () => {
      const chat = await loadChat([OWN_USER_ID, 'ana']);
      expect(await pressAna()).toBe(chat);
      expect(queryChannels).not.toHaveBeenCalled();
    });

    it('opens a direct chat loaded from the offline database without a request', async () => {
      const chat = await loadChat([OWN_USER_ID, 'ana']);
      chat.initialized = false;
      chat.offlineMode = true;
      expect(await pressAna()).toBe(chat);
      expect(queryChannels).not.toHaveBeenCalled();
    });

    it.each<[string, () => Promise<unknown>]>([
      ['is with someone else', () => loadChat([OWN_USER_ID, 'bob'])],
      ['has more members', () => loadChat([OWN_USER_ID, 'ana', 'bob'])],
      [
        'has more members than were loaded',
        async () => {
          const chat = await loadChat([OWN_USER_ID, 'ana']);
          chat.data = { ...chat.data, member_count: 3 };
        },
      ],
      ['is a group of two', () => loadChat([OWN_USER_ID, 'ana'], 'group')],
      [
        'is hidden',
        async () => {
          const chat = await loadChat([OWN_USER_ID, 'ana']);
          chat.data = { ...chat.data, hidden: true };
        },
      ],
      [
        'is not loaded yet',
        async () => {
          (await loadChat([OWN_USER_ID, 'ana'])).initialized = false;
        },
      ],
      [
        'was deleted or left',
        async () => {
          (await loadChat([OWN_USER_ID, 'ana'])).state.partialNext({ pendingDisposal: true });
        },
      ],
    ])('asks the server when the loaded chat %s', async (_, load) => {
      await load();
      expect(await pressAna()).toBe(directChat);
      expect(queryChannels).toHaveBeenCalledTimes(1);
    });
  });

  it('gives the user to the app when there is no direct chat, without creating one', async () => {
    queryChannels.mockResolvedValue([]);
    const onChannelSelect = jest.fn();
    const onStartChat = jest.fn();
    const [ana] = await searchPeople({ onChannelSelect, onStartChat });
    fireEvent.press(ana);
    await settle(0);
    expect(onStartChat).toHaveBeenCalledTimes(1);
    expect(onStartChat.mock.calls[0][0].id).toBe('ana');
    expect(onChannelSelect).not.toHaveBeenCalled();
    expect(createChannel).not.toHaveBeenCalled();
  });

  it('warns when there is no direct chat and the app does not start one', async () => {
    queryChannels.mockResolvedValue([]);
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    const [ana] = await searchPeople();
    fireEvent.press(ana);
    await settle(0);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain('onStartChat');
    expect(notificationMessages(client)).toEqual([]);
  });

  it('leaves everything to the app with onUserSelect', async () => {
    const onChannelSelect = jest.fn();
    const onStartChat = jest.fn();
    const onUserSelect = jest.fn();
    const [ana] = await searchPeople({ onChannelSelect, onStartChat, onUserSelect });
    fireEvent.press(ana);
    await settle(0);
    expect(onUserSelect).toHaveBeenCalledTimes(1);
    expect(onUserSelect.mock.calls[0][0].id).toBe('ana');
    expect(queryChannels).not.toHaveBeenCalled();
    expect(onChannelSelect).not.toHaveBeenCalled();
    expect(onStartChat).not.toHaveBeenCalled();
  });

  it('does not open the own user', async () => {
    class EveryUserSource extends UserSearchSource {
      protected filterQueryResults(items: ReturnType<typeof buildUser>[]) {
        return [buildUser(OWN_USER_ID, 'Me'), ...items];
      }
    }
    const onUserSelect = jest.fn();
    const [me, ana] = await searchPeople({ onUserSelect }, new EveryUserSource(client));
    expect(me).toBeDisabled();
    fireEvent.press(me);
    expect(onUserSelect).not.toHaveBeenCalled();
    fireEvent.press(ana);
    expect(onUserSelect).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['opens nothing for the own user from a custom row', undefined, 0],
    ['leaves the own user from a custom row to onUserSelect', jest.fn(), 1],
  ])('%s', async (_label, onUserSelect, selectCount) => {
    const ownUser = buildUser(OWN_USER_ID);
    const CustomRow = () => {
      const openUserResult = useOpenUserSearchResult();
      return <Text onPress={() => openUserResult(ownUser)}>custom row</Text>;
    };
    const onChannelSelect = jest.fn();
    const onStartChat = jest.fn();
    jest.spyOn(client, 'queryUsers').mockResolvedValue({ users: [buildUser('ana')] } as never);
    renderSearch({
      client,
      onChannelSelect,
      onStartChat,
      onUserSelect,
      overrides: { SearchSectionUserItem: CustomRow },
      searchController: new SearchController({ client, sources: [new UserSearchSource(client)] }),
    });
    await settle();
    await typeQuery('a');
    fireEvent.press(screen.getByText('custom row'));
    await settle(0);

    expect(queryChannels).not.toHaveBeenCalled();
    expect(onChannelSelect).not.toHaveBeenCalled();
    expect(onStartChat).not.toHaveBeenCalled();
    if (onUserSelect) expect(onUserSelect).toHaveBeenCalledTimes(selectCount);
  });

  it('says when the lookup takes long or fails, and retries', async () => {
    let fail: (error: Error) => void = () => undefined;
    queryChannels.mockReturnValueOnce(new Promise((_, reject) => (fail = reject)));
    const onChannelSelect = jest.fn();
    const onStartChat = jest.fn();
    const [ana] = await searchPeople({ onChannelSelect, onStartChat });
    fireEvent.press(ana);
    await settle(100);
    expect(notificationMessages(client)).toEqual([]);
    await settle(600);
    expect(notificationMessages(client)).toEqual(['Opening…']);

    await act(async () => {
      fail(networkError());
      await jest.advanceTimersByTimeAsync(0);
    });
    expect(notificationMessages(client)).toEqual(["Couldn't open"]);
    expect(onChannelSelect).not.toHaveBeenCalled();
    expect(onStartChat).not.toHaveBeenCalled();

    await act(async () => {
      client.notifications.notifications[0].actions?.[0].handler();
      await jest.advanceTimersByTimeAsync(0);
    });
    expect(queryChannels).toHaveBeenCalledTimes(2);
    expect(onChannelSelect).toHaveBeenCalledTimes(1);
    expect(notificationMessages(client)).toEqual([]);
  });

  it('opens only the last pressed result', async () => {
    const answers: Array<() => void> = [];
    queryChannels.mockImplementation(
      () => new Promise((resolve) => answers.push(() => resolve([]))),
    );
    const onStartChat = jest.fn();
    const [ana, bob] = await searchPeople({ onStartChat });
    fireEvent.press(ana);
    fireEvent.press(bob);
    await act(async () => {
      answers.reverse().forEach((answer) => answer());
      await jest.advanceTimersByTimeAsync(0);
    });
    expect(answers).toHaveLength(2);
    expect(onStartChat).toHaveBeenCalledTimes(1);
    expect(onStartChat.mock.calls[0][0].id).toBe('bob');
  });
});
