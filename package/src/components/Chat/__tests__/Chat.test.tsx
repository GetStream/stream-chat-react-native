import type { PropsWithChildren } from 'react';
import React from 'react';
import { View } from 'react-native';

import NetInfo from '@react-native-community/netinfo';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react-native';

import { SearchController, StreamChat } from 'stream-chat';

import type { ChatContextValue } from '../../../contexts/chatContext/ChatContext';
import { useChatContext } from '../../../contexts/chatContext/ChatContext';

import type { TranslationContextValue } from '../../../contexts/translationContext/TranslationContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import { sqliteMock } from '../../../mock-builders/DB/mock';
import dispatchConnectionChangedEvent from '../../../mock-builders/event/connectionChanged';
import { getTestClient, getTestClientWithUser, setUser } from '../../../mock-builders/mock';
import { DEFAULT_MAX_SYNC_EVENTS_LIMIT } from '../../../store/constants';
import { SqliteClient, SqliteClientError } from '../../../store/SqliteClient';
import { Streami18n } from '../../../utils/i18n/Streami18n';
import { Chat } from '../Chat';

/**
 * Replaces the sync manager's socket subscription with a spy wrapping it, and hands back the spy.
 *
 * It is a bare unsubscribe function now rather than `{ unsubscribe }` — the status store's
 * `subscribe` returns one directly — so "was the previous one released?" is answered by whether this
 * was called. `init()` releases whatever is assigned at the time, which is what makes the swap work.
 */
const captureSyncSubscription = async (client: StreamChat) => {
  await waitFor(() =>
    expect(client.offlineDb!.syncManager.connectionChangedListener).toEqual(expect.any(Function)),
  );

  const released = jest.fn(client.offlineDb!.syncManager.connectionChangedListener!);
  client.offlineDb!.syncManager.connectionChangedListener = released;
  return released;
};

/**
 * How many syncs one offline/online cycle sets off.
 *
 * This replaces counting `connection.changed` listeners on the client: the sync manager reads the
 * socket's status store now, and a store subscription is not enumerable from outside. Counting the
 * work a single reconnect produces tests the thing that assertion was a proxy for — a stacked
 * subscription syncs twice — and does it without reaching into the store's internals.
 */
const syncsPerReconnect = async (client: StreamChat) => {
  const syncManager = client.offlineDb!.syncManager as unknown as {
    syncAndExecutePendingTasks: () => Promise<void>;
  };
  const sync = jest.spyOn(syncManager, 'syncAndExecutePendingTasks').mockResolvedValue(undefined);

  // Awaited separately: the sync manager's handler is async, so the online edge must be allowed to
  // settle before the spy is read.
  await act(() => {
    dispatchConnectionChangedEvent(client, false);
  });
  await act(() => {
    dispatchConnectionChangedEvent(client, true);
  });

  const { length } = sync.mock.calls;
  sync.mockRestore();
  return length;
};

const ChatContextConsumer = ({ fn }: { fn: (ctx: ChatContextValue) => void }) => {
  fn(useChatContext());
  return <View testID='children' />;
};

const TranslationContextConsumer = ({ fn }: { fn: (ctx: TranslationContextValue) => void }) => {
  fn(useTranslationContext());
  return <View testID='children' />;
};

describe('Chat', () => {
  afterEach(() => {
    cleanup();
    jest.clearAllMocks();
  });

  // A fresh client per test. The NetInfo reporter is installed once per CLIENT and deliberately
  // never torn down on unmount, so a client shared across tests would only ever subscribe in the
  // first one — and `clearAllMocks` would then hide that it had happened at all.
  let chatClient: ReturnType<typeof getTestClient>;
  beforeEach(() => {
    chatClient = getTestClient();
  });

  it('renders children without crashing', async () => {
    const { getByTestId } = render(
      <Chat client={chatClient}>
        <View testID='children' />
      </Chat>,
    );

    await waitFor(() => expect(getByTestId('children')).toBeTruthy());
  });

  it('installs a NetInfo reporter that feeds client.networkConnection', async () => {
    // The whole RN integration: the client cannot detect device network status itself, so <Chat>
    // has to register a listener. Driving the captured callback proves the wiring end to end.
    render(
      <Chat client={chatClient}>
        <View testID='children' />
      </Chat>,
    );

    await waitFor(() => expect(NetInfo.addEventListener).toHaveBeenCalled());
    const report = (NetInfo.addEventListener as jest.Mock).mock.calls[0][0];

    act(() => report({ isConnected: false, isInternetReachable: false }));
    expect(chatClient.networkConnection.isOnline).toBe(false);

    act(() => report({ isConnected: true, isInternetReachable: true }));
    expect(chatClient.networkConnection.isOnline).toBe(true);
  });

  it('prefers isInternetReachable, falling back to isConnected while it is null', async () => {
    render(
      <Chat client={chatClient}>
        <View testID='children' />
      </Chat>,
    );

    await waitFor(() => expect(NetInfo.addEventListener).toHaveBeenCalled());
    const report = (NetInfo.addEventListener as jest.Mock).mock.calls[0][0];

    // Connected to a network that cannot actually reach the internet is offline for our purposes.
    act(() => report({ isConnected: true, isInternetReachable: false }));
    expect(chatClient.networkConnection.isOnline).toBe(false);

    // ...but until NetInfo has probed, isInternetReachable is null and isConnected is all we have.
    act(() => report({ isConnected: true, isInternetReachable: null }));
    expect(chatClient.networkConnection.isOnline).toBe(true);
  });

  it('keeps a reporter the app registered before mounting', async () => {
    const statusReporter = jest.fn(() => () => undefined);
    chatClient.config.set({ client: { networkConnection: { statusReporter } } });

    const { getByTestId } = render(
      <Chat client={chatClient}>
        <View testID='children' />
      </Chat>,
    );
    await waitFor(() => expect(getByTestId('children')).toBeTruthy());

    expect(chatClient.networkConnection.config.statusReporter).toBe(statusReporter);
    expect(NetInfo.addEventListener).not.toHaveBeenCalled();
  });

  it('keeps a reporter passed to the client constructor', async () => {
    const statusReporter = jest.fn(() => () => undefined);
    const client = new StreamChat('key', { client: { networkConnection: { statusReporter } } });

    const { getByTestId } = render(
      <Chat client={client}>
        <View testID='children' />
      </Chat>,
    );
    await waitFor(() => expect(getByTestId('children')).toBeTruthy());

    expect(client.networkConnection.config.statusReporter).toBe(statusReporter);
    expect(NetInfo.addEventListener).not.toHaveBeenCalled();
  });

  it('keeps the NetInfo listener alive after unmount, because the client outlives <Chat>', async () => {
    // The reporter's lifetime is the CLIENT's, not this component's. Releasing it here would leave
    // `isOnline` frozen at a stale value (`setStatusReporter(null)` keeps the last status by design),
    // and the client is still used outside the React tree — push handling, background work.
    const unsubscribe = jest.fn();
    (NetInfo.addEventListener as jest.Mock).mockReturnValueOnce(unsubscribe);

    const { unmount } = render(
      <Chat client={chatClient}>
        <View testID='children' />
      </Chat>,
    );

    await waitFor(() => expect(NetInfo.addEventListener).toHaveBeenCalled());
    unmount();

    expect(unsubscribe).not.toHaveBeenCalled();
  });

  it('does not stack NetInfo listeners when <Chat> remounts with the same client', async () => {
    // The regression guard for dropping the teardown: the reporter is a stable module-scope
    // reference, so `ConfigController`'s no-op write check and the observer's installed-reporter
    // identity guard both short-circuit a re-install. An inline reporter would subscribe every mount.
    const { unmount } = render(
      <Chat client={chatClient}>
        <View testID='children' />
      </Chat>,
    );
    await waitFor(() => expect(NetInfo.addEventListener).toHaveBeenCalledTimes(1));
    unmount();

    render(
      <Chat client={chatClient}>
        <View testID='children' />
      </Chat>,
    );

    await waitFor(() => expect(screen.getByTestId('children')).toBeTruthy());
    expect(NetInfo.addEventListener).toHaveBeenCalledTimes(1);
  });

  it('keeps connection status off the chat context', async () => {
    // It lives on the client's own stores, read through useWSConnectionState /
    // useNetworkConnectionState — so a socket flap no longer re-renders every context consumer.
    let context: ChatContextValue = {} as ChatContextValue;

    render(
      <Chat client={chatClient}>
        <ChatContextConsumer
          fn={(ctx) => {
            context = ctx;
          }}
        />
      </Chat>,
    );

    await waitFor(() => expect(context.client).toBe(chatClient));
    expect('isOnline' in context).toBe(false);
    expect('connectionRecovering' in context).toBe(false);
  });

  it('keeps the user on a failed connect only while offline support is enabled', async () => {
    // Assigning the old client field compiled and did nothing, so this guards the config write.
    const { rerender } = render(
      <Chat client={chatClient} enableOfflineSupport>
        <View testID='children' />
      </Chat>,
    );

    await waitFor(() =>
      expect(chatClient.config.getConfig('client')?.persistUserOnConnectionFailure).toBe(true),
    );

    rerender(
      <Chat client={chatClient}>
        <View testID='children' />
      </Chat>,
    );

    await waitFor(() =>
      expect(chatClient.config.getConfig('client')?.persistUserOnConnectionFailure).toBe(false),
    );
  });
});

describe('ChatContext', () => {
  afterEach(cleanup);
  const chatClient = getTestClient();
  it('exposes the chat context', async () => {
    let context: ChatContextValue = {} as ChatContextValue;

    render(
      <Chat client={chatClient}>
        <ChatContextConsumer
          fn={(ctx) => {
            context = ctx;
          }}
        />
      </Chat>,
    );

    await waitFor(() => {
      expect(context.client).toBe(chatClient);
      expect(Object.keys(context).sort()).toEqual([
        'client',
        'getAppSettings',
        'isMessageAIGenerated',
        'searchController',
      ]);
    });
  });

  // The context used to be rebuilt by every mute, every new connection id and a listener count, and
  // everything reading it re-rendered with it.
  it('keeps the same value through mutes and reconnects', async () => {
    const client = await getTestClientWithUser({ id: 'me' });
    const contexts: ChatContextValue[] = [];

    render(
      <Chat client={client}>
        <ChatContextConsumer fn={(ctx) => contexts.push(ctx)} />
      </Chat>,
    );
    await waitFor(() => expect(client.getAppSettings).toHaveBeenCalled());
    const first = contexts[contexts.length - 1];

    act(() => {
      client.mutedUsersStore.next({
        mutedUsers: [{ target: { id: 'other' }, user: { id: 'me' } }],
      } as unknown as Parameters<typeof client.mutedUsersStore.next>[0]);
      client.mutedChannels = [
        { channel: { cid: 'messaging:muted' } },
      ] as typeof client.mutedChannels;
      client.clientID = 'a-new-connection';
      dispatchConnectionChangedEvent(client, false);
      dispatchConnectionChangedEvent(client, true);
    });

    expect(new Set(contexts).size).toBe(1);
    expect(contexts[contexts.length - 1]).toBe(first);
  });

  it('creates a search controller for channels only and disposes it on unmount', async () => {
    const contexts: ChatContextValue[] = [];
    const createChat = () => (
      <Chat client={chatClient}>
        <ChatContextConsumer fn={(ctx) => contexts.push(ctx)} />
      </Chat>
    );

    const { rerender, unmount } = render(createChat());
    await waitFor(() => expect(contexts.length).toBeGreaterThan(0));
    const { searchController } = contexts[0];
    const dispose = jest.spyOn(searchController, 'dispose');

    rerender(createChat());
    expect(contexts[contexts.length - 1].searchController).toBe(searchController);
    expect(searchController.sources.map(({ type }) => type)).toEqual(['channels']);
    expect(dispose).not.toHaveBeenCalled();

    unmount();
    expect(dispose).toHaveBeenCalledTimes(1);
  });

  it('uses the search controller of the app and never registers or disposes it', async () => {
    const searchController = new SearchController({ client: chatClient, sources: [] });
    const registerSubscriptions = jest.spyOn(searchController, 'registerSubscriptions');
    const dispose = jest.spyOn(searchController, 'dispose');
    let context: ChatContextValue = {} as ChatContextValue;

    const { unmount } = render(
      <Chat client={chatClient} searchController={searchController}>
        <ChatContextConsumer
          fn={(ctx) => {
            context = ctx;
          }}
        />
      </Chat>,
    );
    await waitFor(() => expect(context.searchController).toBe(searchController));

    unmount();
    expect(registerSubscriptions).not.toHaveBeenCalled();
    expect(dispose).not.toHaveBeenCalled();
  });

  it.each([
    ['leaves search', false, ''],
    ['leaves the search controller of the app alone', true, 'secret'],
  ])('%s when the user changes', async (_label, isCustom, expectedQuery) => {
    const client = await getTestClientWithUser({ id: 'first-user' });
    const customController = isCustom ? new SearchController({ client }) : undefined;
    let context = {} as ChatContextValue;
    const buildChat = () => (
      <Chat client={client} searchController={customController} style={{}}>
        <ChatContextConsumer fn={(ctx) => (context = ctx)} />
      </Chat>
    );
    const { rerender, unmount } = render(buildChat());
    await waitFor(() => expect(context.searchController).toBeDefined());
    const { searchController } = context;
    const search = () => {
      searchController.activate();
      searchController.state.partialNext({ searchQuery: 'secret' });
    };
    const publish = (isHealthy: boolean) =>
      act(() => client.wsConnection.state.partialNext({ isHealthy }));

    search();
    publish(false);
    publish(true);
    rerender(buildChat());
    expect(searchController.searchQuery).toBe('secret');

    await act(() => setUser(client, { id: 'second-user' } as never));
    publish(false);
    expect(searchController.searchQuery).toBe(expectedQuery);
    expect(searchController.isActive).toBe(isCustom);
    unmount();
  });

  it('rebuilds the value when isMessageAIGenerated changes', async () => {
    let context: ChatContextValue = {} as ChatContextValue;
    const consumer = (
      <ChatContextConsumer
        fn={(ctx) => {
          context = ctx;
        }}
      />
    );
    const first = jest.fn(() => false);
    const second = jest.fn(() => true);

    const { rerender } = render(
      <Chat client={chatClient} isMessageAIGenerated={first}>
        {consumer}
      </Chat>,
    );
    await waitFor(() => expect(context.isMessageAIGenerated).toBe(first));

    rerender(
      <Chat client={chatClient} isMessageAIGenerated={second}>
        {consumer}
      </Chat>,
    );
    await waitFor(() => expect(context.isMessageAIGenerated).toBe(second));
  });
});

describe('TranslationContext', () => {
  afterEach(() => {
    jest.clearAllMocks();
    cleanup();
  });

  const chatClient = getTestClient();
  it('exposes the translation context', async () => {
    let context: TranslationContextValue = {} as TranslationContextValue;

    render(
      <Chat client={chatClient}>
        <TranslationContextConsumer
          fn={(ctx) => {
            context = ctx;
          }}
        />
      </Chat>,
    );

    await waitFor(() => {
      expect(context).toBeInstanceOf(Object);
      expect(context.t).toBeInstanceOf(Function);
      expect(context.tDateTimeParser).toBeInstanceOf(Function);
    });
  });

  it('uses the i18nInstance provided in props', async () => {
    let context: TranslationContextValue = {} as TranslationContextValue;
    const i18nInstance = new Streami18n();
    const { t, tDateTimeParser } = await i18nInstance.init();

    // `t` and `tDateTimeParser` are getters over the state store now, so the sentinels go in through
    // the store rather than being assigned onto the instance.
    i18nInstance.state.partialNext({
      t: (() => 't') as typeof i18nInstance.t,
      tDateTimeParser: (() => 'tDateTimeParser') as typeof i18nInstance.tDateTimeParser,
    });

    render(
      <Chat client={chatClient} i18nInstance={i18nInstance}>
        <TranslationContextConsumer
          fn={(ctx) => {
            context = ctx;
          }}
        />
      </Chat>,
    );

    await waitFor(() => {
      expect(context.t).not.toBe(t);
      expect(context.t).toBe(i18nInstance.t);
      expect(context.tDateTimeParser).not.toBe(tDateTimeParser);
      expect(context.tDateTimeParser).toBe(i18nInstance.tDateTimeParser);
    });
  });

  it('updates the context when props change', async () => {
    let context: TranslationContextValue = {} as TranslationContextValue;
    const i18nInstance = new Streami18n();

    // `t` and `tDateTimeParser` are getters over the state store now, so the sentinels go in through
    // the store rather than being assigned onto the instance.
    i18nInstance.state.partialNext({
      t: (() => 't') as typeof i18nInstance.t,
      tDateTimeParser: (() => 'tDateTimeParser') as typeof i18nInstance.tDateTimeParser,
    });

    const { rerender } = render(
      <Chat client={chatClient} i18nInstance={i18nInstance}>
        <TranslationContextConsumer
          fn={(ctx) => {
            context = ctx;
          }}
        />
      </Chat>,
    );

    await waitFor(() => {
      expect(context.t).toBe(i18nInstance.t);
      expect(context.tDateTimeParser).toBe(i18nInstance.tDateTimeParser);
    });

    const newI18nInstance = new Streami18n();

    newI18nInstance.state.partialNext({
      t: (() => 'newT') as typeof newI18nInstance.t,
      tDateTimeParser: (() => 'newtDateTimeParser') as typeof newI18nInstance.tDateTimeParser,
    });

    rerender(
      <Chat client={chatClient} i18nInstance={newI18nInstance}>
        <TranslationContextConsumer
          fn={(ctx) => {
            context = ctx;
          }}
        />
      </Chat>,
    );
    await waitFor(() => {
      expect(context.t).not.toBe(i18nInstance.t);
      expect(context.t).toBe(newI18nInstance.t);
      expect(context.tDateTimeParser).not.toBe(i18nInstance.tDateTimeParser);
      expect(context.tDateTimeParser).toBe(newI18nInstance.tDateTimeParser);
    });
  });

  it('makes sure DBSyncManager listeners are cleaned up after Chat remount', async () => {
    const chatClientWithUser = await getTestClientWithUser({ id: 'testID' });

    // initial mount and render
    const { rerender } = render(<Chat client={chatClientWithUser} enableOfflineSupport key={1} />);

    const initSpy = jest.spyOn(chatClientWithUser.offlineDb!.syncManager, 'init');
    const released = await captureSyncSubscription(chatClientWithUser);

    // remount
    rerender(<Chat client={chatClientWithUser} enableOfflineSupport key={2} />);

    await waitFor(() => {
      expect(initSpy).toHaveBeenCalledTimes(1);
      expect(released).toHaveBeenCalledTimes(0);
    });

    expect(await syncsPerReconnect(chatClientWithUser)).toBe(1);
  });

  it('makes sure DBSyncManager listeners are cleaned up if the user changes', async () => {
    const chatClientWithUser = await getTestClientWithUser({ id: 'testID1' });

    // initial render
    const { rerender } = render(<Chat client={chatClientWithUser} enableOfflineSupport />);

    const initSpy = jest.spyOn(chatClientWithUser.offlineDb!.syncManager, 'init');
    const released = await captureSyncSubscription(chatClientWithUser);

    await act(async () => {
      await setUser(chatClientWithUser, { id: 'testID2' });
    });

    // rerender with different user ID
    rerender(<Chat client={chatClientWithUser} enableOfflineSupport />);

    await waitFor(() => {
      expect(initSpy).toHaveBeenCalledTimes(2);
      // The second init() released the first subscription before taking out its own.
      expect(released).toHaveBeenCalledTimes(1);
    });

    expect(await syncsPerReconnect(chatClientWithUser)).toBe(1);
  });

  it('makes sure DBSyncManager state stays intact during normal rerenders', async () => {
    const chatClientWithUser = await getTestClientWithUser({ id: 'testID' });

    // initial render
    const { rerender } = render(<Chat client={chatClientWithUser} enableOfflineSupport />);

    const initSpy = jest.spyOn(chatClientWithUser.offlineDb!.syncManager, 'init');
    const released = await captureSyncSubscription(chatClientWithUser);

    // rerender
    rerender(<Chat client={chatClientWithUser} enableOfflineSupport />);

    await waitFor(() => {
      expect(initSpy).toHaveBeenCalledTimes(1);
      expect(released).toHaveBeenCalledTimes(0);
    });

    expect(await syncsPerReconnect(chatClientWithUser)).toBe(1);
  });

  it('forwards maxSyncEventsLimit to the offline DB sync manager', async () => {
    const chatClientWithUser = await getTestClientWithUser({ id: 'testID' });

    render(<Chat client={chatClientWithUser} enableOfflineSupport maxSyncEventsLimit={42} />);

    await waitFor(() => {
      expect(chatClientWithUser.offlineDb).toBeDefined();
    });
    expect(chatClientWithUser.offlineDb!.syncManager.syncMaxEventCount).toBe(42);
  });

  it('defaults maxSyncEventsLimit to 250 when not provided', async () => {
    const chatClientWithUser = await getTestClientWithUser({ id: 'testID' });

    render(<Chat client={chatClientWithUser} enableOfflineSupport />);

    await waitFor(() => {
      expect(chatClientWithUser.offlineDb).toBeDefined();
    });
    expect(chatClientWithUser.offlineDb!.syncManager.syncMaxEventCount).toBe(
      DEFAULT_MAX_SYNC_EVENTS_LIMIT,
    );
    expect(DEFAULT_MAX_SYNC_EVENTS_LIMIT).toBe(250);
  });

  it('disables the sync event limit when maxSyncEventsLimit is false', async () => {
    const chatClientWithUser = await getTestClientWithUser({ id: 'testID' });

    render(<Chat client={chatClientWithUser} enableOfflineSupport maxSyncEventsLimit={false} />);

    await waitFor(() => {
      expect(chatClientWithUser.offlineDb).toBeDefined();
    });
    // `false` opts out: the client stores no limit (undefined), so replay always runs.
    expect(chatClientWithUser.offlineDb!.syncManager.syncMaxEventCount).toBeUndefined();
  });
});

describe('Chat with a user connected after it mounted', () => {
  afterEach(cleanup);

  // Nothing told <Chat> that a user had connected: it read `client.userID` during render, so the
  // offline database was only set up if something unrelated happened to re-render it afterwards.
  it('sets up the offline database for that user and then renders its children', async () => {
    const client = getTestClient();

    render(
      <Chat client={client} enableOfflineSupport>
        <View testID='children' />
      </Chat>,
    );
    // Let everything <Chat> starts on mount (translations, NetInfo) settle first, so the user
    // connecting is the only thing left that could make it render again.
    await waitFor(() => expect(screen.getByTestId('children')).toBeTruthy());
    await act(() => new Promise((resolve) => setTimeout(resolve, 100)));
    expect(client.offlineDb).toBeUndefined();

    act(() => {
      const user = { id: 'late-user', mutes: [] };
      Object.assign(client, { _user: { ...user }, user });
      // The socket coming up is the next thing connectUser() does after setting the user.
      // eslint-disable-next-line no-underscore-dangle -- internal status setter, no public way to flip it
      client.wsConnection._setStatus({ isHealthy: true });
    });

    await waitFor(() => expect(client.offlineDb?.state.getLatestValue().userId).toBe('late-user'));
    await waitFor(() => expect(screen.getByTestId('children')).toBeTruthy());
  });
});

describe('Chat offline DB encryption', () => {
  const installedSpies: jest.SpyInstance[] = [];

  /**
   * Registers a spy for teardown. Deliberately not jest.restoreAllMocks(): that also
   * restores the connection privates mockClient() stubs out on every client created
   * by earlier tests in this file, after which those clients reconnect for real and
   * the failed websocket handshake resurfaces as an unhandled error somewhere else.
   */
  const track = <T extends jest.SpyInstance>(spy: T): T => {
    installedSpies.push(spy);
    return spy;
  };

  /**
   * Chat mounts useConnectionLifecycle, which opens the websocket whenever the app comes to the
   * foreground. Left real, that connection attempt outlives the test and rejects
   * asynchronously. Nothing in this block needs a connection.
   */
  const createClient = async () => {
    const client = await getTestClientWithUser({ id: 'testID' });
    track(jest.spyOn(client, 'openConnection').mockResolvedValue(undefined));
    track(jest.spyOn(client, 'closeConnection').mockResolvedValue(undefined));
    return client;
  };

  /** Minimal error boundary, since `<Chat>` reports encryption failures by throwing. */
  class Boundary extends React.Component<
    PropsWithChildren<{ onCatch: (error: Error) => void }>,
    { caught: boolean }
  > {
    override state = { caught: false };

    static getDerivedStateFromError() {
      return { caught: true };
    }

    override componentDidCatch(error: Error) {
      this.props.onCatch(error);
    }

    override render() {
      return this.state.caught ? <View testID='boundary' /> : this.props.children;
    }
  }

  afterEach(() => {
    cleanup();
    installedSpies.splice(0).forEach((spy) => spy.mockRestore());
    SqliteClient.getEncryptionKey = undefined;
  });

  it('does not configure an encryption key when the prop is omitted', async () => {
    const chatClientWithUser = await createClient();

    render(<Chat client={chatClientWithUser} enableOfflineSupport />);

    await waitFor(() => expect(chatClientWithUser.offlineDb).toBeDefined());
    expect(SqliteClient.getEncryptionKey).toBeUndefined();
  });

  it('forwards getOfflineDbEncryptionKey to the sqlite client', async () => {
    const chatClientWithUser = await createClient();
    const getOfflineDbEncryptionKey = jest.fn().mockResolvedValue('a-stable-key');

    render(
      <Chat
        client={chatClientWithUser}
        enableOfflineSupport
        getOfflineDbEncryptionKey={getOfflineDbEncryptionKey}
      />,
    );

    await waitFor(() => expect(chatClientWithUser.offlineDb).toBeDefined());
    await waitFor(() => expect(getOfflineDbEncryptionKey).toHaveBeenCalled());
  });

  it('does not re-initialize when getOfflineDbEncryptionKey is a new function every render', async () => {
    const chatClientWithUser = await createClient();
    const resolveKey = jest.fn().mockResolvedValue('a-stable-key');

    // An inline arrow is the shape integrators reach for first, so a changing
    // identity must not restart initialization on every render.
    const { rerender } = render(
      <Chat
        client={chatClientWithUser}
        enableOfflineSupport
        getOfflineDbEncryptionKey={() => resolveKey()}
      />,
    );

    await waitFor(() => expect(chatClientWithUser.offlineDb).toBeDefined());
    const initSpy = track(jest.spyOn(chatClientWithUser.offlineDb!, 'init'));

    rerender(
      <Chat
        client={chatClientWithUser}
        enableOfflineSupport
        getOfflineDbEncryptionKey={() => resolveKey()}
      />,
    );
    rerender(
      <Chat
        client={chatClientWithUser}
        enableOfflineSupport
        getOfflineDbEncryptionKey={() => resolveKey()}
      />,
    );

    await waitFor(() => expect(initSpy).not.toHaveBeenCalled());
  });

  it.each<[string, () => Promise<string | undefined>, string]>([
    ['the key cannot be read', () => Promise.resolve(undefined), 'ENCRYPTION_KEY_UNAVAILABLE'],
    [
      'the key getter throws',
      () => Promise.reject(new Error('keychain is locked')),
      'ENCRYPTION_KEY_UNAVAILABLE',
    ],
  ])('throws %s so an error boundary can decide', async (_label, getKey, code) => {
    const chatClientWithUser = await createClient();
    track(jest.spyOn(console, 'warn').mockImplementation(() => undefined));
    track(jest.spyOn(console, 'error').mockImplementation(() => undefined));
    track(jest.spyOn(console, 'log').mockImplementation(() => undefined));
    const onCatch = jest.fn();

    const { getByTestId } = render(
      <Boundary onCatch={onCatch}>
        <Chat client={chatClientWithUser} enableOfflineSupport getOfflineDbEncryptionKey={getKey}>
          <View testID='children' />
        </Chat>
      </Boundary>,
    );

    await waitFor(() => expect(getByTestId('boundary')).toBeTruthy());
    expect(onCatch).toHaveBeenCalledWith(expect.any(SqliteClientError));
    expect((onCatch.mock.calls[0][0] as SqliteClientError).code).toBe(code);
    // Never silently downgraded to online-only.
    expect(() => getByTestId('children')).toThrow();
  });

  it('throws when the native build has no SQLCipher', async () => {
    const chatClientWithUser = await createClient();
    track(jest.spyOn(console, 'error').mockImplementation(() => undefined));
    track(jest.spyOn(console, 'log').mockImplementation(() => undefined));
    track(jest.spyOn(sqliteMock, 'isSQLCipher').mockReturnValue(false));
    const onCatch = jest.fn();

    const { getByTestId } = render(
      <Boundary onCatch={onCatch}>
        <Chat
          client={chatClientWithUser}
          enableOfflineSupport
          getOfflineDbEncryptionKey={() => Promise.resolve('a-stable-key')}
        />
      </Boundary>,
    );

    await waitFor(() => expect(getByTestId('boundary')).toBeTruthy());
    expect((onCatch.mock.calls[0][0] as SqliteClientError).code).toBe('SQLCIPHER_BUILD_MISSING');
  });

  it('throws OFFLINE_DB_UNREADABLE without deleting the database', async () => {
    const chatClientWithUser = await createClient();
    track(jest.spyOn(console, 'warn').mockImplementation(() => undefined));
    track(jest.spyOn(console, 'error').mockImplementation(() => undefined));
    track(jest.spyOn(console, 'log').mockImplementation(() => undefined));
    // Preflight passes, then the first read of the file fails to decrypt.
    track(
      jest
        .spyOn(SqliteClient, 'getUserPragmaVersion')
        .mockRejectedValue(new Error('Querying for user_version failed: file is not a database')),
    );
    const deleteSpy = track(jest.spyOn(SqliteClient, 'deleteDatabase'));
    const onCatch = jest.fn();

    const { getByTestId } = render(
      <Boundary onCatch={onCatch}>
        <Chat
          client={chatClientWithUser}
          enableOfflineSupport
          getOfflineDbEncryptionKey={() => Promise.resolve('a-stable-key')}
        />
      </Boundary>,
    );

    await waitFor(() => expect(getByTestId('boundary')).toBeTruthy());
    expect((onCatch.mock.calls[0][0] as SqliteClientError).code).toBe('OFFLINE_DB_UNREADABLE');
    // Wiping is the integrator's decision, made from the boundary.
    expect(deleteSpy).not.toHaveBeenCalled();
  });

  it('never attaches an offline DB it cannot open', async () => {
    const chatClientWithUser = await createClient();
    track(jest.spyOn(console, 'warn').mockImplementation(() => undefined));
    track(jest.spyOn(console, 'error').mockImplementation(() => undefined));
    track(jest.spyOn(console, 'log').mockImplementation(() => undefined));
    const setOfflineDBApiSpy = track(jest.spyOn(chatClientWithUser, 'setOfflineDBApi'));

    const { getByTestId } = render(
      <Boundary onCatch={() => undefined}>
        <Chat
          client={chatClientWithUser}
          enableOfflineSupport
          getOfflineDbEncryptionKey={() => Promise.resolve(undefined)}
        />
      </Boundary>,
    );

    await waitFor(() => expect(getByTestId('boundary')).toBeTruthy());

    // Parts of the client write through `client.offlineDb` without checking that it
    // initialized - queryChannels upserts into it - so an instance we cannot open
    // would turn those writes into rejections.
    expect(setOfflineDBApiSpy).not.toHaveBeenCalled();
    expect(chatClientWithUser.offlineDb).toBeUndefined();
  });

  it('renders normally when nothing is wrong with encryption', async () => {
    const chatClientWithUser = await createClient();
    const onCatch = jest.fn();

    const { getByTestId } = render(
      <Boundary onCatch={onCatch}>
        <Chat
          client={chatClientWithUser}
          enableOfflineSupport
          getOfflineDbEncryptionKey={() => Promise.resolve('a-stable-key')}
        >
          <View testID='children' />
        </Chat>
      </Boundary>,
    );

    await waitFor(() => expect(getByTestId('children')).toBeTruthy());
    expect(onCatch).not.toHaveBeenCalled();
  });
});
