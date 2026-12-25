import type { TextStyle } from 'react-native';
import { AccessibilityInfo, Keyboard, StyleSheet, Text } from 'react-native';

import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react-native';
import type { Channel, SearchSource, StreamChat } from 'stream-chat';

import { OverlayProvider, useSearchContext } from '../../../contexts';
import { defaultTheme } from '../../../contexts/themeContext/utils/theme';
import {
  buildChannel,
  buildMessage,
  buildSearch,
  buildSearchAllResponse,
  buildUser,
  createSearchClient,
  createUnifiedSearchController,
  OWN_USER_ID,
  renderSearch,
  renderSections,
  settle,
  typeQuery,
} from '../../../mock-builders/search';
import { Chat } from '../../Chat/Chat';
import { SearchExpandedSection } from '../SearchSections/SearchExpandedSection';
import { SearchSections } from '../SearchSections/SearchSections';

const networkError = () => Object.assign(new Error('Network Error'), { isAxiosError: true });

const people = ['ana', 'bob', 'cat'].map((id) => buildUser(id, `Test ${id}`));
const foundChannels = ['one', 'two', 'three'].map((id) =>
  buildChannel(id, { name: `Channel ${id}` }),
);
const messages = [1, 2, 3].map((n) => buildMessage(`m${n}`, `a test number ${n}`));

const everything = () =>
  buildSearchAllResponse(
    { channels: foundChannels, messages, users: people },
    { messages: { next: 'cursor-1', results: messages.map((message) => ({ message })) } },
  );

const notificationMessages = (client: StreamChat) =>
  client.notifications.notifications.map(({ message }) => message);

describe('SearchSections', () => {
  let client: StreamChat;
  let channels: Channel[];
  let searchAll: jest.SpyInstance;

  beforeEach(async () => {
    ({ channels, client } = await createSearchClient(['team']));
    searchAll = jest
      .spyOn(client, 'searchAll')
      .mockImplementation(() => Promise.resolve(everything()));
    jest.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  const renderAndSearch = async (
    options: Partial<Parameters<typeof renderSections>[0]> = {},
    query = 'test',
  ) => {
    const result = renderSections({ client, ...options });
    await settle();
    await typeQuery(query);
    return result;
  };

  it('asks for all sections in one request and shows them in order', async () => {
    await renderAndSearch();
    expect(searchAll).toHaveBeenCalledTimes(1);
    expect([...searchAll.mock.calls[0][0].entities].sort()).toEqual([
      'channels',
      'messages',
      'users',
    ]);

    const titles = screen
      .getAllByTestId('search-section-header')
      .map((header) => within(header).getByText(/People|Channels|Messages/).props.children);
    expect(titles).toEqual(['People', 'Channels', 'Messages']);
    expect(screen.getAllByTestId('search-section-user-item')).toHaveLength(3);
    expect(screen.getAllByTestId('search-section-channel-item')).toHaveLength(3);
    expect(screen.getAllByTestId('search-section-message-item')).toHaveLength(3);
  });

  it('shows skeletons while the first page loads', async () => {
    let answer: (response: unknown) => void = () => undefined;
    searchAll.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    await renderAndSearch();
    expect(
      screen.getAllByTestId('search-section-skeleton', { includeHiddenElements: true }),
    ).toHaveLength(3);
    await act(async () => {
      answer(everything());
      await jest.advanceTimersByTimeAsync(0);
    });
    expect(
      screen.queryByTestId('search-section-skeleton', { includeHiddenElements: true }),
    ).toBeNull();
  });

  it('hides empty and unsupported sections', async () => {
    searchAll.mockResolvedValue(
      buildSearchAllResponse(
        { channels: foundChannels },
        { messages: { error: { code: 'unsupported', message: 'off' } } },
      ),
    );
    await renderAndSearch();
    expect(screen.getAllByTestId('search-section-header')).toHaveLength(1);
    expect(screen.getByText('Channels')).toBeTruthy();
  });

  it('shows one message when nothing was found anywhere', async () => {
    searchAll.mockResolvedValue(buildSearchAllResponse({}));
    await renderAndSearch();
    expect(screen.getByText('No results for "test"')).toBeTruthy();
    expect(screen.queryByTestId('search-section-header')).toBeNull();
  });

  it('retries a failed request once for all sections', async () => {
    searchAll.mockRejectedValueOnce(networkError());
    await renderAndSearch();
    expect(screen.getByText("Couldn't load results")).toBeTruthy();
    fireEvent.press(screen.getByText('Try again'));
    await settle();
    expect(searchAll).toHaveBeenCalledTimes(2);
    expect(searchAll.mock.calls[1][0].entities).toHaveLength(3);
    expect(screen.getAllByTestId('search-section-header')).toHaveLength(3);
  });

  it('aborts the request when the text is cleared while it runs', async () => {
    searchAll.mockImplementation(() => new Promise(() => undefined));
    await renderAndSearch();
    const { signal } = searchAll.mock.calls[0][1];
    expect(signal.aborted).toBe(false);
    fireEvent.press(screen.getByTestId('search-clear-button'));
    expect(signal.aborted).toBe(true);
    await settle();
    expect(screen.queryByTestId('search-sections')).toBeNull();
  });

  it('keeps "Try again" on screen, disabled, while the retry runs', async () => {
    searchAll.mockRejectedValueOnce(networkError());
    await renderAndSearch();
    searchAll.mockImplementation(() => new Promise(() => undefined));
    fireEvent.press(screen.getByText('Try again'));
    await settle();
    expect(screen.getByText("Couldn't load results")).toBeTruthy();
    expect(screen.getByTestId('search-retry-button')).toBeDisabled();
  });

  it('retries only the section that failed', async () => {
    searchAll.mockResolvedValueOnce(
      buildSearchAllResponse(
        { channels: foundChannels, users: people },
        { messages: { error: { code: 'backend_timeout', message: 'slow' } } },
      ),
    );
    await renderAndSearch();
    expect(screen.getByText("Couldn't load messages")).toBeTruthy();
    expect(screen.getAllByTestId('search-section-channel-item')).toHaveLength(3);

    fireEvent.press(screen.getByText('Try again'));
    await settle();
    expect(searchAll.mock.calls[1][0].entities).toEqual(['messages']);
    expect(screen.getAllByTestId('search-section-message-item')).toHaveLength(3);
  });

  const seeAll = () => within(screen.getByTestId('search-expanded-section'));

  it('hands the source of "See all" to the app and stays as it is', async () => {
    const onSeeAllPress = jest.fn();
    await renderAndSearch({ onSeeAllPress });
    fireEvent.press(screen.getByTestId('search-see-all-messages'));
    expect(onSeeAllPress).toHaveBeenCalledTimes(1);
    expect(onSeeAllPress.mock.calls[0][0].type).toBe('messages');
    expect(screen.getByTestId('search-bar-input').props.value).toBe('test');
    expect(screen.getAllByTestId('search-section-header')).toHaveLength(3);
  });

  it('shows every section and its rows when the app sets no callbacks', async () => {
    await renderAndSearch({
      onChannelSelect: undefined,
      onSeeAllPress: undefined,
      onStartChat: undefined,
      onThreadSelect: undefined,
      onUserSelect: undefined,
    });
    ['users', 'channels', 'messages'].forEach((type) =>
      expect(screen.getByTestId(`search-section-${type}`)).toBeTruthy(),
    );
    const messageRows = screen.getAllByTestId('search-section-message-item');
    expect(messageRows).toHaveLength(3);
    fireEvent.press(messageRows[0]);
    await settle(0);
    expect(screen.getAllByTestId('search-section-header')).toHaveLength(3);
  });

  it('has no "See all" when the app does not handle it', async () => {
    await renderAndSearch({ onSeeAllPress: undefined });
    expect(screen.getAllByTestId('search-section-header')).toHaveLength(3);
    expect(screen.queryByText('See all')).toBeNull();
  });

  it('shows every result of a source on its own screen, starting with the loaded rows', async () => {
    await renderAndSearch();
    fireEvent.press(screen.getByTestId('search-see-all-messages'));
    expect(searchAll).toHaveBeenCalledTimes(1);
    expect(seeAll().getByText('Results for "test"')).toBeTruthy();
    expect(seeAll().getAllByTestId('search-section-message-item')).toHaveLength(3);

    searchAll.mockResolvedValue(
      buildSearchAllResponse({ messages: [buildMessage('m4', 'one more test')] }),
    );
    fireEvent(screen.getByTestId('search-result-list'), 'endReached');
    await settle();
    expect(searchAll).toHaveBeenCalledTimes(2);
    expect(searchAll.mock.calls[1][0]).toMatchObject({
      entities: ['messages'],
      next: { messages: 'cursor-1' },
    });
    expect(seeAll().getAllByTestId('search-section-message-item')).toHaveLength(4);

    fireEvent.press(screen.getByTestId('search-back-button'));
    expect(screen.queryByTestId('search-expanded-section')).toBeNull();
    expect(screen.getByTestId('search-bar-input').props.value).toBe('test');
    expect(screen.getAllByTestId('search-section-header')).toHaveLength(3);
    expect(screen.getAllByTestId('search-section-message-item')).toHaveLength(3);
  });

  it('starts a chat with a person from its own screen', async () => {
    const queryChannels = jest.spyOn(client, 'queryChannelsAndHydrate').mockResolvedValue([]);
    searchAll.mockResolvedValue(
      buildSearchAllResponse({}, { users: { next: 'cursor-1', users: people } }),
    );
    const onStartChat = jest.fn();
    await renderAndSearch({ onStartChat });
    fireEvent.press(screen.getByTestId('search-see-all-users'));
    fireEvent.press(seeAll().getAllByTestId('search-section-user-item')[0]);
    await settle(0);
    expect(queryChannels).toHaveBeenCalledTimes(1);
    expect(onStartChat).toHaveBeenCalledTimes(1);
    expect(onStartChat.mock.calls[0][0].id).toBe('ana');
  });

  it('closes the keyboard when a list is dragged', async () => {
    const dismiss = jest.spyOn(Keyboard, 'dismiss');
    await renderAndSearch();
    dismiss.mockClear();
    fireEvent(screen.getAllByTestId('search-section-header')[0], 'scrollBeginDrag', {});
    expect(dismiss).toHaveBeenCalledTimes(1);

    fireEvent.press(screen.getByTestId('search-see-all-messages'));
    dismiss.mockClear();
    fireEvent(screen.getByTestId('search-result-list'), 'scrollBeginDrag', {});
    expect(dismiss).toHaveBeenCalledTimes(1);
  });

  it('offers a retry when a next page fails, and waits for it', async () => {
    await renderAndSearch();
    fireEvent.press(screen.getByTestId('search-see-all-messages'));
    searchAll.mockRejectedValue(networkError());
    const list = screen.getByTestId('search-result-list');
    fireEvent(list, 'endReached');
    await settle();
    expect(notificationMessages(client)).toEqual(['Error loading more']);
    expect(searchAll).toHaveBeenCalledTimes(2);

    await settle(5000);
    fireEvent(list, 'endReached');
    await settle();
    expect(searchAll).toHaveBeenCalledTimes(2);

    searchAll.mockResolvedValue(
      buildSearchAllResponse({ messages: [buildMessage('m4', 'one more test')] }),
    );
    await act(async () => {
      client.notifications.notifications[0].actions?.[0].handler();
      await jest.advanceTimersByTimeAsync(600);
    });
    expect(notificationMessages(client)).toEqual([]);
    expect(seeAll().getAllByTestId('search-section-message-item')).toHaveLength(4);
  });

  it('shows a snackbar only on the screen it belongs to', async () => {
    await renderAndSearch();
    fireEvent.press(screen.getByTestId('search-see-all-messages'));
    searchAll.mockRejectedValue(networkError());
    fireEvent(screen.getByTestId('search-result-list'), 'endReached');
    await settle();
    expect(screen.getAllByText('Error loading more')).toHaveLength(1);
    expect(seeAll().getByText('Error loading more')).toBeTruthy();
  });

  it('draws the given rows and nothing for an unknown source', async () => {
    const searchController = createUnifiedSearchController(client);
    await renderAndSearch({ searchController });
    const renderSeeAll = (sourceType: string) =>
      render(
        <OverlayProvider>
          <Chat client={client} searchController={searchController}>
            <SearchExpandedSection
              sectionItemComponents={{
                messages: ({ item }: { item: { id: string } }) => <Text>{`row ${item.id}`}</Text>,
              }}
              sourceType={sourceType}
            />
          </Chat>
        </OverlayProvider>,
      );
    renderSeeAll('messages');
    await settle(0);
    expect(screen.getByText('row m1')).toBeTruthy();
    expect(screen.queryByTestId('search-back-button')).toBeNull();

    renderSeeAll('files');
    await settle(0);
    expect(screen.queryByTestId('search-expanded-section')).toBeNull();
  });

  it('removes the snackbar when the "See all" screen is left', async () => {
    await renderAndSearch();
    fireEvent.press(screen.getByTestId('search-see-all-messages'));
    searchAll.mockRejectedValue(networkError());
    fireEvent(screen.getByTestId('search-result-list'), 'endReached');
    await settle();
    fireEvent.press(screen.getByTestId('search-back-button'));
    await settle(0);
    expect(notificationMessages(client)).toEqual([]);
  });

  it('stops the text at the limit and says so', async () => {
    await renderAndSearch({}, '😀'.repeat(81));
    expect(Array.from(screen.getByTestId('search-bar-input').props.value as string)).toHaveLength(
      80,
    );
    expect(screen.getByTestId('search-notice-warning')).toBeTruthy();
    expect(searchAll.mock.calls[0][0].query).toBe('😀'.repeat(80));

    await typeQuery('short');
    expect(screen.queryByTestId('search-notice-warning')).toBeNull();
  });

  it('keeps working when the controller searches without a text', async () => {
    const consoleError = jest.spyOn(console, 'error');
    const searchController = createUnifiedSearchController(client);
    await renderAndSearch({ children: null, searchController });
    await act(async () => {
      await searchController.search();
    });
    expect(screen.getByTestId('search-sections')).toBeTruthy();
    expect(consoleError).not.toHaveBeenCalled();
  });

  it('says when only some messages could be searched', async () => {
    searchAll.mockResolvedValue(
      buildSearchAllResponse(
        {},
        {
          messages: {
            results: messages.map((message) => ({ message })),
            results_warning: { warning_code: 1, warning_description: 'partial' },
          },
        },
      ),
    );
    await renderAndSearch();
    expect(screen.getByTestId('search-partial-results-note')).toBeTruthy();
  });

  describe('rows', () => {
    it('names a direct chat after the other user and counts the members of a group', async () => {
      searchAll.mockResolvedValue(
        buildSearchAllResponse({
          channels: [
            buildChannel('direct', { memberIds: [OWN_USER_ID, 'Sam'] }),
            buildChannel('group', { memberIds: [OWN_USER_ID, 'Sam', 'Kim'], name: 'Group' }),
          ],
        }),
      );
      await renderAndSearch();
      const [direct, group] = screen.getAllByTestId('search-section-channel-item');
      expect(within(direct).getByText('Sam')).toBeTruthy();
      expect(within(direct).getByText('Direct message')).toBeTruthy();
      expect(within(group).getByText('Group')).toBeTruthy();
      expect(within(group).getByText('3 members')).toBeTruthy();
    });

    it('adds the channel to a group message, and shows a system message as the channel', async () => {
      const direct = buildChannel('direct', { memberIds: [OWN_USER_ID, 'sam'] });
      searchAll.mockResolvedValue(
        buildSearchAllResponse({
          messages: [
            buildMessage('m1', 'a test'),
            buildMessage('m2', 'a test', { channel: direct }),
            buildMessage('m3', 'a test', { type: 'system' }),
          ],
        }),
      );
      await renderAndSearch();
      const labels = screen
        .getAllByTestId('search-section-message-item')
        .map((row) => row.props.accessibilityLabel);
      expect(labels[0]).toMatch(/^Sam in Team: a test/);
      expect(labels[1]).toMatch(/^Sam: a test/);
      expect(labels[2]).toMatch(/^Team: a test/);
    });

    it('highlights the searched text in names, usernames, channel names and messages', async () => {
      const farewell = buildChannel('farewell', { name: "Mateo's Farewell" });
      searchAll.mockResolvedValue(
        buildSearchAllResponse({
          channels: [farewell],
          messages: [
            buildMessage('m1', 'Can you ask Mate or Mateo about it?', { channel: farewell }),
          ],
          users: [buildUser('mateo', 'Mateo Ruiz')],
        }),
      );
      await renderAndSearch({}, 'mate');

      const getHighlights = (testID: string) =>
        within(screen.getByTestId(testID))
          .getAllByText(/./)
          .map(({ props }) => ({
            style: StyleSheet.flatten<TextStyle>(props.style) ?? {},
            text: props.children,
          }))
          .filter(
            ({ style }) => style.backgroundColor === defaultTheme.semantics.backgroundCoreHighlight,
          );

      const userHighlights = getHighlights('search-section-user-item');
      expect(userHighlights.map(({ text }) => text)).toEqual(['Mate', 'Mate']);
      expect(userHighlights[1].style.color).toBe('#1a1b25');
      expect(getHighlights('search-section-channel-item').map(({ text }) => text)).toEqual([
        'Mate',
      ]);
      const [channelName, ...messageText] = getHighlights('search-section-message-item');
      expect(channelName.text).toBe('Mate');
      expect(channelName.style.fontWeight).toBeUndefined();
      expect(messageText.map(({ text }) => text)).toEqual(['Mate']);
      expect(messageText[0].style.fontWeight).toBe(600);
    });
  });

  describe('opening', () => {
    it('opens a known channel without waiting for a query', async () => {
      searchAll.mockResolvedValue(
        buildSearchAllResponse({ channels: [buildChannel('team', { name: 'Team' })] }),
      );
      const watch = jest.spyOn(channels[0], 'watch');
      const onChannelSelect = jest.fn();
      await renderAndSearch({ onChannelSelect });
      fireEvent.press(screen.getByTestId('search-section-channel-item'));
      await settle(0);
      expect(onChannelSelect).toHaveBeenCalledTimes(1);
      expect(onChannelSelect.mock.calls[0][0]).toBe(channels[0]);
      expect(watch).not.toHaveBeenCalled();
    });
  });

  describe('opening a message', () => {
    it('opens its channel right away', async () => {
      const jumpToMessage = jest
        .spyOn(channels[0].messagePaginator, 'jumpToMessage')
        .mockReturnValue(new Promise(() => undefined));
      const onChannelSelect = jest.fn();
      await renderAndSearch({ onChannelSelect });
      fireEvent.press(screen.getAllByTestId('search-section-message-item')[1]);
      expect(jumpToMessage.mock.calls[0][0]).toBe('m2');
      expect(onChannelSelect).toHaveBeenCalledWith(channels[0], {
        message: expect.objectContaining({ id: 'm2' }),
      });
    });
  });

  it('does not open anything after the "See all" screen was left', async () => {
    let sendThread: (thread: never) => void = () => undefined;
    jest
      .spyOn(client, 'getThreadAndHydrate')
      .mockReturnValue(new Promise((resolve) => (sendThread = resolve)));
    const replies = [1, 2, 3].map((n) => buildMessage(`r${n}`, 'a test', { parent_id: 'parent' }));
    searchAll.mockResolvedValue(
      buildSearchAllResponse(
        {},
        { messages: { next: 'cursor-1', results: replies.map((message) => ({ message })) } },
      ),
    );
    const onThreadSelect = jest.fn();
    await renderAndSearch({ onThreadSelect });
    fireEvent.press(screen.getByTestId('search-see-all-messages'));
    fireEvent.press(seeAll().getAllByTestId('search-section-message-item')[0]);
    fireEvent.press(screen.getByTestId('search-back-button'));
    await settle(600);
    expect(notificationMessages(client)).toEqual([]);
    await act(async () => {
      sendThread({ id: 'parent', messagePaginator: { jumpToMessage: jest.fn() } } as never);
      await jest.advanceTimersByTimeAsync(0);
    });
    expect(onThreadSelect).not.toHaveBeenCalled();
  });

  it('does not render a section again when another one is retried', async () => {
    searchAll.mockResolvedValueOnce(
      buildSearchAllResponse(
        { users: people },
        { messages: { error: { code: 'backend_timeout', message: 'slow' } } },
      ),
    );
    const renderPerson = jest.fn();
    const SearchSectionUserItem = ({ item }: { item: { id: string } }) => {
      renderPerson(item.id);
      return <Text>{item.id}</Text>;
    };
    await renderAndSearch({ overrides: { SearchSectionUserItem } });
    renderPerson.mockClear();
    fireEvent.press(screen.getByText('Try again'));
    await settle();
    expect(screen.getAllByTestId('search-section-message-item')).toHaveLength(3);
    expect(renderPerson).not.toHaveBeenCalled();
  });

  it('does not render the rows again when it gets new inline callbacks', async () => {
    const renderPerson = jest.fn();
    const options = {
      client,
      overrides: {
        SearchResults: SearchSections,
        SearchSectionUserItem: ({ item }: { item: { id: string } }) => {
          useSearchContext();
          renderPerson(item.id);
          return <Text>{item.id}</Text>;
        },
      },
      searchController: createUnifiedSearchController(client),
    };
    const { rerender } = renderSearch({ ...options, onChannelSelect: () => undefined });
    await settle();
    await typeQuery('test');
    expect(renderPerson).toHaveBeenCalled();
    renderPerson.mockClear();

    rerender(buildSearch({ ...options, onChannelSelect: () => undefined }));
    await settle();
    expect(renderPerson).not.toHaveBeenCalled();
  });

  it('renders only the field for a key press while the results load', async () => {
    const renderSectionsChild = jest.fn();
    const renderSkeleton = jest.fn();
    const controller = createUnifiedSearchController(client);
    renderSections({
      client,
      overrides: {
        SearchQueryLimitNotice: () => {
          renderSectionsChild();
          return null;
        },
        SearchSectionSkeleton: () => {
          renderSkeleton();
          return null;
        },
      },
      searchController: controller,
    });
    await settle();
    const input = screen.getByTestId('search-bar-input');
    fireEvent.changeText(input, 't');
    expect(renderSkeleton).toHaveBeenCalled();
    renderSectionsChild.mockClear();
    renderSkeleton.mockClear();

    fireEvent.changeText(input, 'te');
    fireEvent.changeText(input, 'tes');
    expect(screen.getByTestId('search-bar-input').props.value).toBe('tes');
    expect(renderSectionsChild).not.toHaveBeenCalled();
    expect(renderSkeleton).not.toHaveBeenCalled();
  });

  it('does not render a section again when "See all" loads more of it', async () => {
    const renderHeader = jest.fn();
    await renderAndSearch({
      overrides: {
        SearchSectionHeader: ({
          onSeeAllPress,
          source,
        }: {
          source: SearchSource;
          onSeeAllPress?: () => void;
        }) => {
          renderHeader();
          return (
            <Text onPress={onSeeAllPress} testID={`see-all-${source.type}`}>
              {source.type}
            </Text>
          );
        },
      },
    });
    fireEvent.press(screen.getByTestId('see-all-messages'));
    await settle();
    renderHeader.mockClear();

    searchAll.mockResolvedValue(
      buildSearchAllResponse({ messages: [buildMessage('m4', 'one more test')] }),
    );
    fireEvent(screen.getByTestId('search-result-list'), 'endReached');
    await settle();
    expect(seeAll().getAllByTestId('search-section-message-item')).toHaveLength(4);
    expect(renderHeader).not.toHaveBeenCalled();
  });

  it('does not render the children again while text is typed', async () => {
    const renderList = jest.fn();
    const ChannelListStub = () => {
      renderList();
      return <Text>The channel list</Text>;
    };
    renderSections({ children: <ChannelListStub />, client });
    await settle();
    renderList.mockClear();
    await typeQuery('t');
    await typeQuery('test');
    fireEvent.press(screen.getByTestId('search-cancel-button'));
    expect(renderList).not.toHaveBeenCalled();
  });

  it('tells a screen reader how many results each section has', async () => {
    const announce = jest
      .spyOn(AccessibilityInfo, 'announceForAccessibility')
      .mockImplementation(() => undefined);
    await renderAndSearch({ accessibility: { enabled: true } });
    await settle(1000);
    expect(announce).toHaveBeenCalledTimes(1);
    expect(announce).toHaveBeenCalledWith(
      'People, 3 results. Channels, 3 results. Messages, 3 or more results',
    );
  });

  it('draws the overrides of its parts', async () => {
    const overrides = {
      SearchSectionHeader: () => <Text>custom header</Text>,
      SearchSectionUserItem: () => <Text>custom person</Text>,
    };
    await renderAndSearch({ overrides });
    expect(screen.getAllByText('custom header')).toHaveLength(3);
    expect(screen.getAllByText('custom person')).toHaveLength(3);
  });
});

describe('Chat', () => {
  it('sends nothing for search until it is used', async () => {
    const { client } = await createSearchClient(['team']);
    const searchAll = jest.spyOn(client, 'searchAll');
    const queryChannels = jest.spyOn(client, 'queryChannelsAndHydrate');
    render(
      <Chat client={client} searchController={createUnifiedSearchController(client)}>
        <Text>app</Text>
      </Chat>,
    );
    await act(async () => {
      await Promise.resolve();
    });
    expect(searchAll).not.toHaveBeenCalled();
    expect(queryChannels).not.toHaveBeenCalled();
    cleanup();
  });
});
