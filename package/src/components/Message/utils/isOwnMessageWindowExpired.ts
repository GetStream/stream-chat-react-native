import { nsToMs } from 'stream-chat';
import type { Channel, LocalMessage } from 'stream-chat';

import { MessageStatusTypes } from '../../../utils/utils';

export type OwnMessageWindowAction = 'delete' | 'edit';

const windows = {
  delete: { anyCapability: 'delete-any-message', field: 'message_delete_window' },
  edit: { anyCapability: 'update-any-message', field: 'message_edit_window' },
} as const;

/**
 * Whether the channel type's time limit for the author to edit or delete their own message has
 * passed. The server rejects the request past it, so the action should not start.
 *
 * @param channel The channel of the message.
 * @param message The message.
 * @param action The action to check.
 * @returns `true` when the limit has passed.
 */
export const isOwnMessageWindowExpired = (
  channel: Channel,
  message: LocalMessage,
  action: OwnMessageWindowAction,
) => {
  const { anyCapability, field } = windows[action];
  // Absent on older backends and on configs stored before the field existed. 0 means no limit.
  const windowSeconds = channel.serverConfig?.[field] ?? 0;
  if (windowSeconds <= 0 || !message.created_at) {
    return false;
  }
  if (message.user?.id !== channel.getClient().userId) {
    return false;
  }
  // A bounced message or a failed send exists only on this device.
  if (
    message.type === 'error' ||
    (message.status === MessageStatusTypes.FAILED && !message.message_text_updated_at)
  ) {
    return false;
  }
  if (channel.state.getLatestValue().ownCapabilities.includes(anyCapability)) {
    return false;
  }
  return Date.now() > nsToMs(message.created_at) + windowSeconds * 1000;
};
