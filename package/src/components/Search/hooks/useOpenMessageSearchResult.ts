import { Keyboard } from 'react-native';

import type { JumpToMessageOptions, MessagePaginator } from 'stream-chat';

import { cancelSearchResultOpen, useSearchResultOpenFeedback } from './useSearchResultOpenFeedback';

import { useChatContext } from '../../../contexts/chatContext/ChatContext';
import { useSearchContext } from '../../../contexts/searchContext/SearchContext';
import { useStableCallback } from '../../../hooks/useStableCallback';
import { DEFAULT_HIGHLIGHT_DURATION } from '../../MessageList/hooks/useMessageListFocus';
import type { SearchedMessage } from '../types';
import { addToChannelLists } from '../utils/addToChannelLists';

/**
 * Starts the jump without waiting for it. A failed one adds its own notification, which shows in
 * the message list. It rejects only when the channel ended meanwhile.
 */
const startJump = (
  paginator: MessagePaginator,
  messageId: string,
  options?: JumpToMessageOptions,
) => {
  paginator
    .jumpToMessage(messageId, {
      focusReason: 'jump-to-message',
      focusSignalTtlMs: DEFAULT_HIGHLIGHT_DURATION,
      ...options,
    })
    .catch((error: unknown) => console.warn('Jumping to the found message failed:', error));
};

/**
 * Returns a function that opens a message search result: in its thread for a reply, else in its
 * channel. The screen changes right away and the message is loaded there. Only a thread that is
 * not loaded yet is requested first.
 *
 * @param emitter Names the caller in the notifications.
 * @returns The function. It takes the message.
 */
export const useOpenMessageSearchResult = (emitter = 'useOpenMessageSearchResult') => {
  const { client } = useChatContext();
  const { onChannelSelect, onThreadSelect } = useSearchContext();
  const runOpen = useSearchResultOpenFeedback(emitter);

  return useStableCallback((message: SearchedMessage) => {
    const { channel: resultChannel, id: messageId, parent_id: parentId } = message;
    if (!resultChannel) return;
    Keyboard.dismiss();

    if (parentId) {
      void runOpen(async (isLatest) => {
        const fetchedThread =
          client.threads.get(parentId) ??
          (await client.getThreadAndHydrate({ message_id: parentId }, { watch: true }));
        if (!isLatest()) return;
        const thread = client.threads.get(parentId) ?? fetchedThread;
        startJump(thread.messagePaginator, messageId);
        onThreadSelect(thread, { message });
      });
      return;
    }

    cancelSearchResultOpen(client);
    const channel = client.channel(resultChannel.type, resultChannel.id);
    // Started before the screen changes, so `Channel` finds a jump running and adds none of its own.
    startJump(channel.messagePaginator, messageId, { watchChannel: true });
    onChannelSelect(channel, { message });
    addToChannelLists(client, channel);
  });
};
