import type { Channel, ChannelResponse, UserResponse } from 'stream-chat';

/**
 * Returns how many members a result's channel has: its `member_count`, or the members that came
 * with it when there are more.
 *
 * @param channel The channel of the search result.
 * @returns The member count.
 */
export const getResponseMemberCount = (channel: ChannelResponse) =>
  Math.max(channel.member_count ?? 0, channel.members?.length ?? 0);

/**
 * Returns the users of the result's members.
 *
 * @param channel The channel of the search result.
 * @returns The users, without the members that carry none.
 */
export const getResponseUsers = (channel: ChannelResponse) =>
  (channel.members ?? []).map(({ user }) => user).filter((user): user is UserResponse => !!user);

/**
 * Returns the other user of a direct chat.
 *
 * @param channel The channel of the search result.
 * @param ownUserId The id of the connected user.
 * @returns The other user, or `undefined` for a group.
 */
export const getDirectChatUser = (channel: ChannelResponse, ownUserId?: string) => {
  if (getResponseMemberCount(channel) > 2) return undefined;
  return getResponseUsers(channel).find(({ id }) => id !== ownUserId);
};

/**
 * Describes a channel that is already in memory the way a search response would, so the rows can
 * draw from it.
 *
 * @param channel The channel.
 * @returns The channel data with its members.
 */
export const getResponseFromChannel = (channel: Channel): ChannelResponse | undefined => {
  if (!channel.data) return undefined;
  return {
    ...(channel.data as ChannelResponse),
    cid: channel.cid,
    ...(channel.id && { id: channel.id }),
    members: Object.values(channel.state.members),
    type: channel.type,
  };
};
