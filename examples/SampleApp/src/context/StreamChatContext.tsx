import type { PropsWithChildren } from 'react';
import React from 'react';
import { createContext, useState } from 'react';

import type { Channel as ChannelType, Thread } from 'stream-chat';

export type StreamChatContextType = {
  channel: ChannelType | undefined;
  setChannel: React.Dispatch<React.SetStateAction<ChannelType | undefined>>;
  setThread: React.Dispatch<React.SetStateAction<Thread | null | undefined>>;
  thread: Thread | null | undefined;
};

export const StreamChatContext = createContext<StreamChatContextType>({
  channel: undefined,
  setChannel: () => {},
  setThread: () => {},
  thread: undefined,
});

export const StreamChatProvider = ({ children }: PropsWithChildren) => {
  const [channel, setChannel] = useState<ChannelType | undefined>(undefined);
  const [thread, setThread] = useState<Thread | null | undefined>(undefined);

  return (
    <StreamChatContext.Provider value={{ channel, setChannel, thread, setThread }}>
      {children}
    </StreamChatContext.Provider>
  );
};

export const useStreamChatContext = () => {
  const context = React.useContext(StreamChatContext);
  if (!context) {
    throw new Error('useStreamChatContext must be used within a StreamChatProvider');
  }
  return context;
};
