import React from 'react';

import type { ChannelPaginator, StreamChat } from 'stream-chat';

import type {
  MessageInputFloatingConfigItem,
  MessageListImplementationConfigItem,
  MessageListModeConfigItem,
  MessageListPruningConfigItem,
  SearchImplementationConfigItem,
} from '../components/SecretMenu.tsx';
import type { LoginConfig } from '../types';

type AppContextType = {
  channelListPaginator: ChannelPaginator | null;
  chatClient: StreamChat | null;
  loginUser: (config: LoginConfig) => void;
  logout: () => void;
  switchUser: (userId?: string) => void;
  perfBenchmarkingEnabled: boolean;
  rtlEnabled: boolean;
  setRTLEnabled: (enabled: boolean) => Promise<void>;
  messageListImplementation: MessageListImplementationConfigItem['id'];
  messageInputFloating: MessageInputFloatingConfigItem['value'];
  messageListMode: MessageListModeConfigItem['mode'];
  messageListPruning: MessageListPruningConfigItem['value'];
  searchImplementation: SearchImplementationConfigItem['id'];
};

export const AppContext = React.createContext({} as AppContextType);

export const useAppContext = () => React.useContext(AppContext);
