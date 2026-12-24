import { act, cleanup, fireEvent, screen } from '@testing-library/react-native';
import { ChannelSearchSource, MessageSearchSource, SearchController } from 'stream-chat';
import type { Channel, StreamChat } from 'stream-chat';

import { getOrCreateChannelApi } from '../../../mock-builders/api/getOrCreateChannel';
import { useMockedApis } from '../../../mock-builders/api/useMockedApis';
import { generateChannelResponse } from '../../../mock-builders/generator/channel';
import { generateMessage } from '../../../mock-builders/generator/message';
import { createSearchClient, renderSearch, settle, typeQuery } from '../../../mock-builders/search';

describe('opening a message search result', () => {
  let client: StreamChat;
  let channel: Channel;

  beforeEach(async () => {
    ({
      channels: [channel],
      client,
    } = await createSearchClient(['team']));
    jest.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  const searchMessages = async (
    options: Partial<Parameters<typeof renderSearch>[0]> = {},
    {
      id = 'team',
      parentIds = [undefined],
    }: { id?: string; parentIds?: Array<string | undefined> } = {},
  ) => {
    jest.spyOn(client, 'search').mockResolvedValue({
      results: parentIds.map((parentId, index) => ({
        message: {
          ...generateMessage({ cid: `messaging:${id}`, id: `found-${index}`, text: 'a test' }),
          channel: { cid: `messaging:${id}`, id, type: 'messaging' },
          parent_id: parentId,
        },
      })),
    } as never);
    const searchController = new SearchController({
      client,
      sources: [new MessageSearchSource(client)],
    });
    renderSearch({ client, searchController, ...options });
    await settle();
    await typeQuery('test');
    return screen.getAllByTestId('search-section-message-item');
  };

  const createThread = () => {
    const jumpToMessage = jest.fn(() => new Promise<boolean>(() => undefined));
    return { jumpToMessage, thread: { id: 'parent', messagePaginator: { jumpToMessage } } };
  };

  const notificationMessages = () =>
    client.notifications.notifications.map(({ message }) => message);

  it('highlights the start of a word, which is how the source finds messages', async () => {
    await searchMessages();
    await typeQuery('te');
    expect(screen.getByText('te')).toBeTruthy();
  });

  it('starts the jump and opens the channel without waiting for it', async () => {
    const calls: string[] = [];
    const jumpToMessage = jest
      .spyOn(channel.messagePaginator, 'jumpToMessage')
      .mockImplementation(() => {
        calls.push('jump');
        return new Promise(() => undefined);
      });
    const onChannelSelect = jest.fn(() => {
      calls.push('select');
    });
    const [row] = await searchMessages({ onChannelSelect });
    fireEvent.press(row);

    expect(calls).toEqual(['jump', 'select']);
    expect(jumpToMessage).toHaveBeenCalledWith(
      'found-0',
      expect.objectContaining({ focusReason: 'jump-to-message', watchChannel: true }),
    );
    expect(onChannelSelect).toHaveBeenCalledWith(channel, {
      message: expect.objectContaining({ id: 'found-0' }),
    });
    await settle(1000);
    expect(notificationMessages()).toEqual([]);
  });

  it('leaves the error of a failed jump to the message list', async () => {
    jest.spyOn(channel.messagePaginator, 'jumpToMessage').mockResolvedValue(false);
    const onChannelSelect = jest.fn();
    const [row] = await searchMessages({ onChannelSelect });
    fireEvent.press(row);
    await settle();

    expect(onChannelSelect).toHaveBeenCalledTimes(1);
    expect(notificationMessages()).toEqual([]);
  });

  it('handles a jump that rejects because the channel ended', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    const error = new Error('disposed');
    jest.spyOn(channel.messagePaginator, 'jumpToMessage').mockRejectedValue(error);
    const [row] = await searchMessages();
    fireEvent.press(row);
    await settle(0);

    expect(warn).toHaveBeenCalledWith(expect.any(String), error);
  });

  it('adds a channel that was not loaded to the lists once the jump loaded it', async () => {
    const ingestChannel = jest.spyOn(client.channelManager, 'ingestChannel');
    client.channel('messaging', 'cold');
    useMockedApis(client, [
      getOrCreateChannelApi(
        generateChannelResponse({ id: 'cold', messages: [generateMessage({ id: 'found-0' })] }),
      ),
    ]);
    const onChannelSelect = jest.fn();
    const [row] = await searchMessages({ onChannelSelect }, { id: 'cold' });
    ingestChannel.mockClear();
    fireEvent.press(row);
    const opened: Channel = onChannelSelect.mock.calls[0][0];
    expect(opened.cid).toBe('messaging:cold');
    expect(opened.initialized).toBe(false);
    expect(ingestChannel).not.toHaveBeenCalled();

    await settle();
    expect(opened.initialized).toBe(true);
    expect(ingestChannel.mock.calls.map(([ingested]) => ingested === opened)).toEqual([true]);
  });

  it('opens a reply right away when its thread is loaded', async () => {
    const { jumpToMessage, thread } = createThread();
    jest.spyOn(client.threads, 'get').mockReturnValue(thread as never);
    const fetchThread = jest.spyOn(client, 'getThreadAndHydrate');
    const onChannelSelect = jest.fn();
    const onThreadSelect = jest.fn();
    const [row] = await searchMessages(
      { onChannelSelect, onThreadSelect },
      { parentIds: ['parent'] },
    );
    fireEvent.press(row);

    expect(onThreadSelect).toHaveBeenCalledWith(thread, {
      message: expect.objectContaining({ id: 'found-0' }),
    });
    expect(jumpToMessage).toHaveBeenCalledWith('found-0', expect.anything());
    expect(fetchThread).not.toHaveBeenCalled();
    expect(onChannelSelect).not.toHaveBeenCalled();
  });

  describe('with a thread that is not loaded', () => {
    let sendThread: () => Promise<void>;
    let thread: ReturnType<typeof createThread>['thread'];

    beforeEach(() => {
      ({ thread } = createThread());
      let resolveThread: (value: never) => void = () => undefined;
      jest
        .spyOn(client, 'getThreadAndHydrate')
        .mockReturnValue(new Promise((resolve) => (resolveThread = resolve)));
      sendThread = () =>
        act(async () => {
          resolveThread(thread as never);
          await jest.advanceTimersByTimeAsync(0);
        });
    });

    it('opens the reply once the thread arrived, without waiting for the jump', async () => {
      const onThreadSelect = jest.fn();
      const [row] = await searchMessages({ onThreadSelect }, { parentIds: ['parent'] });
      fireEvent.press(row);
      await settle();
      expect(notificationMessages()).toEqual(['Opening…']);
      expect(onThreadSelect).not.toHaveBeenCalled();

      await sendThread();
      expect(onThreadSelect.mock.calls[0][0]).toBe(thread);
      expect(notificationMessages()).toEqual([]);
    });

    it('does not open the reply after search was left', async () => {
      const onThreadSelect = jest.fn();
      const [row] = await searchMessages({ onThreadSelect }, { parentIds: ['parent'] });
      fireEvent.press(row);
      fireEvent.press(screen.getByTestId('search-cancel-button'));
      await sendThread();
      expect(onThreadSelect).not.toHaveBeenCalled();
    });

    it('does not open the reply after the screen of search was closed', async () => {
      const onThreadSelect = jest.fn();
      const [row] = await searchMessages({ onThreadSelect }, { parentIds: ['parent'] });
      fireEvent.press(row);
      await settle();
      screen.unmount();
      expect(notificationMessages()).toEqual([]);
      await sendThread();
      expect(onThreadSelect).not.toHaveBeenCalled();
    });

    it('does not open the reply over a message that was opened after it', async () => {
      jest.spyOn(channel.messagePaginator, 'jumpToMessage').mockResolvedValue(true);
      const onChannelSelect = jest.fn();
      const onThreadSelect = jest.fn();
      const [reply, message] = await searchMessages(
        { onChannelSelect, onThreadSelect },
        { parentIds: ['parent', undefined] },
      );
      fireEvent.press(reply);
      fireEvent.press(message);
      await sendThread();
      expect(onChannelSelect).toHaveBeenCalledTimes(1);
      expect(onThreadSelect).not.toHaveBeenCalled();
    });

    it('does not open the reply over a channel that was opened after it', async () => {
      jest.spyOn(ChannelSearchSource.prototype as never, 'query' as never).mockResolvedValue({
        items: [channel],
      } as never);
      const searchController = new SearchController({
        client,
        sources: [new MessageSearchSource(client), new ChannelSearchSource(client)],
      });
      const onChannelSelect = jest.fn();
      const onThreadSelect = jest.fn();
      const [reply] = await searchMessages(
        { onChannelSelect, onThreadSelect, searchController },
        { parentIds: ['parent'] },
      );
      fireEvent.press(reply);
      fireEvent.press(screen.getByText('Channels'));
      await settle();
      fireEvent.press(screen.getByTestId('channel-preview-button'));
      await sendThread();
      expect(onChannelSelect).toHaveBeenCalledTimes(1);
      expect(onThreadSelect).not.toHaveBeenCalled();
    });
  });
});
