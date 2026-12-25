import type { ChannelResponse, MessageResponse, SearchResultMessage } from 'stream-chat';

/** A message found by either the unified search or the classic message search. */
export type SearchedMessage =
  | SearchResultMessage
  | (MessageResponse & { channel?: ChannelResponse });
