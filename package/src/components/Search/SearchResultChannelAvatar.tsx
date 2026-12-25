import { useMemo } from 'react';

import type { ChannelResponse } from 'stream-chat';

import { getDirectChatUser, getResponseUsers } from './utils/channelResponse';

import { useChatContext } from '../../contexts/chatContext/ChatContext';
import { useTheme } from '../../contexts/themeContext/ThemeContext';
import type { AvatarProps } from '../ui/Avatar/Avatar';
import { Avatar } from '../ui/Avatar/Avatar';
import { UserAvatarGroup } from '../ui/Avatar/AvatarGroup';
import { UserAvatar } from '../ui/Avatar/UserAvatar';

export type SearchResultChannelAvatarProps = {
  /** The channel data of the search result. */
  channel: ChannelResponse;
  size?: Extract<AvatarProps['size'], 'lg' | 'xl' | '2xl'>;
};

/** The avatar of a channel that a search returned, drawn without the channel being loaded. */
export const SearchResultChannelAvatar = ({
  channel,
  size = 'xl',
}: SearchResultChannelAvatarProps) => {
  const { client } = useChatContext();
  const {
    theme: { semantics },
  } = useTheme();
  const users = useMemo(() => getResponseUsers(channel), [channel]);
  const usersWithoutSelf = useMemo(
    () => users.filter(({ id }) => id !== client.userId),
    [client.userId, users],
  );
  const directChatUser = getDirectChatUser(channel, client.userId);
  const image = channel.custom?.image;

  if (image) {
    return (
      <Avatar
        backgroundColor={semantics.avatarBgDefault}
        imageUrl={image}
        name={channel.custom?.name ?? channel.cid}
        showBorder
        size={size}
      />
    );
  }
  if (usersWithoutSelf.length > 1) {
    return <UserAvatarGroup showOnlineIndicator={false} size={size} users={users} />;
  }
  return (
    <UserAvatar
      showBorder
      showOnlineIndicator={!!directChatUser?.online}
      size={size}
      user={usersWithoutSelf[0]}
    />
  );
};
