import React from 'react';

import type { Channel } from 'stream-chat';

import { ChannelPreview } from '../../ChannelPreview/ChannelPreview';

export type ChannelSearchResultItemProps = {
  item: Channel;
};

/** A found channel, drawn as the row of the channel list. */
export const ChannelSearchResultItem = React.memo(({ item }: ChannelSearchResultItemProps) => (
  <ChannelPreview channel={item} />
));

ChannelSearchResultItem.displayName = 'ChannelSearchResultItem';
