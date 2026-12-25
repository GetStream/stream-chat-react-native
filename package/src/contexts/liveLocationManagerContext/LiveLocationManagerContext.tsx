import type React from 'react';
import { createContext, useContext, useEffect, useMemo } from 'react';

import { Platform } from 'react-native';

import type { WatchLocation } from 'stream-chat';
import { LiveLocationManager } from 'stream-chat';

import { useChatContext } from '../chatContext/ChatContext';

interface LiveLocationManagerContextValue {
  liveLocationManager: LiveLocationManager | null;
}

const LiveLocationManagerContext = createContext<LiveLocationManagerContextValue>({
  liveLocationManager: null,
});

export const useLiveLocationManagerContext = () => {
  return useContext(LiveLocationManagerContext);
};

export type LiveLocationManagerProviderProps = {
  watchLocation: WatchLocation;
  getDeviceId?: () => string;
};

export const LiveLocationManagerProvider = (
  props: React.PropsWithChildren<LiveLocationManagerProviderProps>,
) => {
  const { client } = useChatContext();
  const { watchLocation, getDeviceId, children } = props;

  const liveLocationManager = useMemo(() => {
    if (!client) {
      return null;
    }
    return new LiveLocationManager({
      client,
      getDeviceId: getDeviceId ?? (() => `react-native-${Platform.OS}-${client.userId}`),
      watchLocation,
    });
  }, [client, getDeviceId, watchLocation]);

  useEffect(() => {
    if (!liveLocationManager) {
      return;
    }
    liveLocationManager
      .init()
      .catch((error) => console.warn('Initializing the live location manager failed:', error));

    return () => {
      liveLocationManager.unregisterSubscriptions();
      liveLocationManager.dispose();
    };
  }, [liveLocationManager]);

  return (
    <LiveLocationManagerContext.Provider value={{ liveLocationManager }}>
      {children}
    </LiveLocationManagerContext.Provider>
  );
};
