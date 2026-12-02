import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { UserMuteResponse } from 'stream-chat';

import { useChatContext } from '../../../contexts';

const selector = (state: { mutedUsers: UserMuteResponse[] }) => ({ mutedUsers: state.mutedUsers });

/**
 * Returns the current user's muted users from `client.mutedUsersStore`, updating reactively.
 *
 * @returns The user mutes.
 */
export function useMutedUsers(): UserMuteResponse[] {
  const { client } = useChatContext();
  return useStateStore(client?.mutedUsersStore, selector)?.mutedUsers ?? [];
}
