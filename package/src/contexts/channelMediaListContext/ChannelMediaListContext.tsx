import type { PropsWithChildren } from 'react';
import React, { useContext, useState } from 'react';

import type { Channel } from 'stream-chat';
import { MessageSearchSource } from 'stream-chat';

import { useChatContext } from '..';
import { DEFAULT_BASE_CONTEXT_VALUE } from '../utils/defaultBaseContextValue';
import { isTestEnvironment } from '../utils/isTestEnvironment';

export type ChannelMediaListContextValue = {
  searchSource: MessageSearchSource;
};

export const ChannelMediaListContext = React.createContext(
  DEFAULT_BASE_CONTEXT_VALUE as ChannelMediaListContextValue,
);

export const ChannelMediaListProvider = ({
  channel,
  children,
  searchSource: searchSourceProp,
}: PropsWithChildren<{ channel: Channel; searchSource?: MessageSearchSource }>) => {
  const { client } = useChatContext();
  const [defaultSearchSource] = useState(() => {
    const source = new MessageSearchSource(client, {
      allowEmptySearchString: true,
      pageSize: 25,
      resetOnNewSearchQuery: false,
    });
    source.messageSearchChannelFilters = { cid: channel.cid, members: undefined };
    source.messageSearchFilters = {
      'attachments.type': { $in: ['image', 'video'] },
      type: undefined,
    };
    // Newest first.
    source.messageSearchSort = [{ field: 'created_at', direction: -1 }];
    source.activate();
    return source;
  });
  const searchSource = searchSourceProp ?? defaultSearchSource;

  return (
    <ChannelMediaListContext.Provider value={{ searchSource }}>
      {children}
    </ChannelMediaListContext.Provider>
  );
};

export const useChannelMediaListContext = () => {
  const contextValue = useContext(
    ChannelMediaListContext,
  ) as unknown as ChannelMediaListContextValue;

  if (contextValue === DEFAULT_BASE_CONTEXT_VALUE && !isTestEnvironment()) {
    throw new Error(
      'The useChannelMediaListContext hook was called outside of the ChannelMediaListContext provider. Render the media list UI inside a ChannelMediaListProvider.',
    );
  }

  return contextValue;
};
