import { useEffect, useRef, useState } from 'react';

import { PermissionsAndroid, Platform } from 'react-native';

import notifee from '@notifee/react-native';
import type { FirebaseMessagingTypes } from '@react-native-firebase/messaging';
import { AuthorizationStatus, getMessaging } from '@react-native-firebase/messaging';
import type { PushProvider } from 'stream-chat';
import { ChannelPaginator, StreamChat } from 'stream-chat';
import { SqliteClient } from 'stream-chat-react-native';

import { USER_TOKENS, USERS } from '../ChatUsers';
import type { LoginConfig } from '../types';
import AsyncStore from '../utils/AsyncStore';
import { createOnFirstSend } from '../utils/startConversation';
import { clearLastToken, getTokenOrProvider, SAMPLE_APP_API_KEY } from '../utils/tokenProvider';

const messaging = getMessaging();

const displayNotification = async (
  remoteMessage: FirebaseMessagingTypes.RemoteMessage,
  channelId: string,
) => {
  const { stream, ...rest } = remoteMessage.data ?? {};
  const data = {
    ...rest,
    ...((stream as unknown as Record<string, string> | undefined) ?? {}), // extract and merge stream object if present
  };
  if (data.body && data.title) {
    await notifee.displayNotification({
      android: {
        channelId,
        pressAction: {
          id: 'default',
        },
      },
      body: data.body as string,
      title: data.title as string,
      data,
    });
  }
};

// Request Push Notification permission from device.
const requestNotificationPermission = async () => {
  const authStatus = await messaging.requestPermission();
  const isEnabled =
    authStatus === AuthorizationStatus.AUTHORIZED || authStatus === AuthorizationStatus.PROVISIONAL;
  console.log('Permission Status', { authStatus, isEnabled });
};

const requestAndroidPermission = async () => {
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    );
    return result === PermissionsAndroid.RESULTS.GRANTED;
  }
  return true;
};

// The query the channel list shows. With a predefined filter the server owns the filter and sort.
const channelListRequestOptions = {
  presence: true,
  state: true,
  watch: true,
  message_limit: 25,
  predefined_filter: 'basic_channel_list_filter',
};

// The app's single client. It lives at module level, so it outlives the components that use it.
const getChatClient = (apiKey: string) =>
  StreamChat.getInstance(apiKey, {
    client: {
      axiosRequestConfig: { timeout: 6000 },
      // keeps the user when connecting fails offline, so the app opens on its offline data and
      // reconnects once the network is back
      persistUserOnConnectionFailure: true,
    },
    // logger: (type, msg) => console.log(type, msg)
  });

export const useChatClient = () => {
  const [chatClient, setChatClient] = useState<StreamChat | null>(null);
  const [channelListPaginator, setChannelListPaginator] = useState<ChannelPaginator | null>(null);
  const [isConnecting, setIsConnecting] = useState(true);

  const unsubscribePushListenersRef = useRef<() => void>(undefined);

  /**
   * @param config the user login config
   * @returns function to unsubscribe from listeners
   */
  const loginUser = async (config: LoginConfig) => {
    // unsubscribe from previous push listeners
    unsubscribePushListenersRef.current?.();
    const client = getChatClient(config.apiKey);

    // Declarative configuration for the instances the SDK builds for us. Registered here, at the
    // client-creation site, rather than from a component effect: some configuration is read once when
    // an instance is constructed, and channels are constructed by `client.channel()` — which can run
    // before a component effect flushes. Behaviour that cannot be expressed as a value (middleware)
    // stays in the `messageComposer` setup function in `App.tsx`.
    //
    // `linkPreviews.enabled` is deliberately not set: it defaults to `true` in v10 and is ANDed with
    // the channel type's `url_enrichment`, so the server has the final say either way.
    client.config.set({
      // Creates a new conversation on its first message (see `NewDirectMessagingScreen`). It
      // applies to every channel, and every other channel's messages are sent the usual way.
      channel: {
        requestHandlers: { sendMessageRequest: createOnFirstSend(client) },
      },
      messageComposer: {
        drafts: { enabled: true },
      },
    });

    // The app owns the channel list's paginator. It lives as long as the user is connected, so the
    // list keeps its channels when its screen unmounts, and is removed on logout.
    const paginator = new ChannelPaginator({
      client,
      id: 'channel-list',
      requestOptions: { ...channelListRequestOptions, filter_values: { user_id: config.userId } },
    });
    client.channelManager.insertPaginator({ paginator });
    setChannelListPaginator(paginator);

    setChatClient(client);

    const user = {
      id: config.userId,
      image: config.userImage,
      name: config.userName,
    };
    await client.connectUser(user, getTokenOrProvider(config));
    await AsyncStore.setItem('@stream-rn-sampleapp-login-config', config);

    const permissionAuthStatus = await messaging.hasPermission();
    let isEnabled =
      permissionAuthStatus === AuthorizationStatus.AUTHORIZED ||
      permissionAuthStatus === AuthorizationStatus.PROVISIONAL;

    if (permissionAuthStatus === AuthorizationStatus.DENIED) {
      isEnabled = await requestAndroidPermission();
    }

    if (isEnabled) {
      // Register FCM token with stream chat server.
      // await messaging.set;
      const apnsToken = await messaging.getAPNSToken();
      const firebaseToken = await messaging.getToken();
      const provider = await AsyncStore.getItem('@stream-rn-sampleapp-push-provider', {
        id: 'firebase',
        name: 'rn-fcm',
      });
      const providerNameOverride = await AsyncStore.getItem<string>(
        `@stream-rn-sampleapp-push-provider-${provider?.id}-override`,
        null,
      );
      const id = provider?.id ?? 'firebase';
      const name =
        providerNameOverride && providerNameOverride?.length > 0
          ? providerNameOverride
          : (provider?.name ?? 'rn-fcm');
      const token = id === 'firebase' ? firebaseToken : (apnsToken ?? firebaseToken);
      // v10 takes one request object and infers the user from the connection, so the `userID`
      // argument v9 needed here is gone.
      await client.createDevice({
        id: token,
        push_provider: id as PushProvider,
        push_provider_name: name,
      });

      // Listen to new FCM tokens and register them with stream chat server.
      const unsubscribeTokenRefresh = messaging.onTokenRefresh(async (newFirebaseToken) => {
        const newApnsToken = await messaging.getAPNSToken();
        const newToken = id === 'firebase' ? newFirebaseToken : (newApnsToken ?? firebaseToken);
        await client.createDevice({
          id: newToken,
          push_provider: id as PushProvider,
          push_provider_name: name,
        });
      });
      // show notifications when on foreground
      const unsubscribeForegroundMessageReceive = messaging.onMessage(async (remoteMessage) => {
        const channelId = await notifee.createChannel({
          id: 'foreground',
          name: 'Foreground Messages',
        });

        await displayNotification(remoteMessage, channelId);
      });

      unsubscribePushListenersRef.current = () => {
        unsubscribeTokenRefresh();
        unsubscribeForegroundMessageReceive();
      };
    }
    setChatClient(client);
  };

  const switchUser = async (userId?: string) => {
    if (chatClient?.userID) {
      return;
    }

    setIsConnecting(true);

    try {
      if (userId) {
        await loginUser({
          apiKey: SAMPLE_APP_API_KEY,
          userId: USERS[userId].id,
          userImage: USERS[userId].image,
          userName: USERS[userId].name,
          userToken: USER_TOKENS[userId],
        });
      } else {
        const config = await AsyncStore.getItem<LoginConfig | null>(
          '@stream-rn-sampleapp-login-config',
          null,
        );

        if (config) {
          const client = getChatClient(config.apiKey);
          // The client is still connected as this user when the app mounts again on a running
          // JS context (on Android, back on the root screen closes the activity but keeps the
          // process). We do not want to login again in that case.
          if (client.userID === config.userId) {
            setChannelListPaginator(
              client.channelManager.paginators.find((p) => p.id === 'channel-list') ?? null,
            );
            setChatClient(client);
          } else {
            await loginUser(config);
          }
        }
      }
    } catch (e) {
      console.warn(e);
    }
    setIsConnecting(false);
  };

  const logout = async () => {
    if (chatClient?.userID) await clearLastToken(chatClient.userID);
    await SqliteClient.resetDB();
    setChatClient(null);
    setChannelListPaginator(null);
    // `disconnectUser` empties the registered channel lists but keeps them registered, so the list
    // that belonged to this user is removed here.
    if (channelListPaginator) {
      chatClient?.channelManager.removePaginator(channelListPaginator);
      channelListPaginator.dispose();
    }
    chatClient?.disconnectUser();
    await AsyncStore.removeItem('@stream-rn-sampleapp-login-config');
  };

  useEffect(() => {
    const run = async () => {
      await requestNotificationPermission();
      await switchUser();
    };
    run();
    return unsubscribePushListenersRef.current;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    channelListPaginator,
    chatClient,
    isConnecting,
    loginUser,
    logout,
    switchUser,
  };
};
