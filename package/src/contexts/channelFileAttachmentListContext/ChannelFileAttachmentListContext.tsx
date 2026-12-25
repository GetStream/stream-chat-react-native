import type { PropsWithChildren } from 'react';
import React, { useContext, useState } from 'react';

import type { Channel } from 'stream-chat';
import { MessageSearchSource } from 'stream-chat';

import { useChatContext } from '..';
import { DEFAULT_BASE_CONTEXT_VALUE } from '../utils/defaultBaseContextValue';
import { isTestEnvironment } from '../utils/isTestEnvironment';

export type ChannelFileAttachmentListContextValue = {
  searchSource: MessageSearchSource;
};

export const ChannelFileAttachmentListContext = React.createContext(
  DEFAULT_BASE_CONTEXT_VALUE as ChannelFileAttachmentListContextValue,
);

export const ChannelFileAttachmentListProvider = ({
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
      $or: [{ 'attachments.type': 'file' }, { 'attachments.type': 'audio' }],
    };
    // Newest first, so the list groups under month section headers.
    source.messageSearchSort = [{ field: 'created_at', direction: -1 }];
    source.activate();
    return source;
  });
  const searchSource = searchSourceProp ?? defaultSearchSource;

  return (
    <ChannelFileAttachmentListContext.Provider value={{ searchSource }}>
      {children}
    </ChannelFileAttachmentListContext.Provider>
  );
};

export const useChannelFileAttachmentListContext = () => {
  const contextValue = useContext(
    ChannelFileAttachmentListContext,
  ) as unknown as ChannelFileAttachmentListContextValue;

  if (contextValue === DEFAULT_BASE_CONTEXT_VALUE && !isTestEnvironment()) {
    throw new Error(
      'The useChannelFileAttachmentListContext hook was called outside of the ChannelFileAttachmentListContext provider. Render the file attachment list UI inside a ChannelFileAttachmentListProvider.',
    );
  }

  return contextValue;
};
