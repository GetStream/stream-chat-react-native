import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { LocalMessage, MessageComposerState } from 'stream-chat';
import { MessageComposer } from 'stream-chat';

import type { MessageComposerAPIContextValue } from './MessageComposerAPIContext';
import { MessageComposerAPIProvider } from './MessageComposerAPIContext';

import type { ChannelProps } from '../../components';
import { useStableCallback } from '../../hooks/useStableCallback';
import { useChatContext } from '../chatContext/ChatContext';
import type { ThreadContextValue } from '../threadContext/ThreadContext';
import { DEFAULT_BASE_CONTEXT_VALUE } from '../utils/defaultBaseContextValue';
import { isTestEnvironment } from '../utils/isTestEnvironment';

export type MessageComposerContextValue = {
  channel: ChannelProps['channel'];
  thread: ThreadContextValue['thread'];
  /**
   * The composer in use: the edit composer while a message is being edited, otherwise the thread's
   * or the channel's own.
   */
  messageComposer: MessageComposer;
  /** The message being edited, if any. */
  editing?: LocalMessage;
};

export const MessageComposerContext = React.createContext(
  DEFAULT_BASE_CONTEXT_VALUE as MessageComposerContextValue,
);

type Props = React.PropsWithChildren<{
  value: Pick<MessageComposerContextValue, 'channel' | 'thread'>;
}>;

const editedMessageSelector = (state: MessageComposerState) => ({
  editedMessage: state.editedMessage,
});

const editedScheduledMessageSelector = (state: MessageComposerState) => ({
  editedScheduledMessage: state.editedScheduledMessage,
});

export const MessageComposerProvider = ({ children, value }: Props) => {
  const { client } = useChatContext();
  const { channel, thread } = value;
  const [editComposer, setEditComposer] = useState<MessageComposer | undefined>(undefined);
  const [scheduledEditComposer, setScheduledEditComposer] = useState<MessageComposer | undefined>(
    undefined,
  );
  const latestScheduledEditComposer = useRef<MessageComposer | undefined>(undefined);

  const messageComposer =
    editComposer ?? scheduledEditComposer ?? thread?.messageComposer ?? channel.messageComposer;

  // Submitting or clearing the edit composer clears its edited message, which ends the edit.
  const { editedMessage } = useStateStore(editComposer?.state, editedMessageSelector) ?? {};
  useEffect(() => {
    if (editComposer && !editedMessage) {
      setEditComposer(undefined);
    }
  }, [editComposer, editedMessage]);

  const { editedScheduledMessage } =
    useStateStore(scheduledEditComposer?.state, editedScheduledMessageSelector) ?? {};
  useEffect(() => {
    if (scheduledEditComposer && !editedScheduledMessage) {
      setScheduledEditComposer(undefined);
    }
  }, [editedScheduledMessage, scheduledEditComposer]);

  useEffect(() => messageComposer.registerSubscriptions(), [messageComposer]);

  const setEditingState: MessageComposerAPIContextValue['setEditingState'] = useStableCallback(
    (message) => {
      if (!message) {
        setEditComposer(undefined);
        return;
      }
      const tag = MessageComposer.constructTag(message);
      const cachedComposer = client.messageComposerCache.get(tag);
      if (cachedComposer) {
        // Starts from the message itself, not from whatever an earlier, abandoned edit left behind.
        cachedComposer.initState({ composition: message });
        setEditComposer(cachedComposer);
        return;
      }
      const composer = new MessageComposer({
        client,
        composition: message,
        compositionContext: message,
      });
      // The cache also keeps the composer's channel in the client's channel store.
      client.messageComposerCache.add(tag, composer);
      setEditComposer(composer);
    },
  );

  const clearEditingState: MessageComposerAPIContextValue['clearEditingState'] = useStableCallback(
    () => setEditComposer(undefined),
  );

  const editScheduledMessage: MessageComposerAPIContextValue['editScheduledMessage'] =
    useStableCallback(async (scheduledMessage) => {
      // Not cached: it lives only as long as the edit.
      const composer = new MessageComposer({ client, compositionContext: channel });
      latestScheduledEditComposer.current = composer;
      await composer.editScheduledMessage(scheduledMessage);
      // When another message was opened while this one loaded, only the last one is shown.
      if (latestScheduledEditComposer.current === composer) {
        setScheduledEditComposer(composer);
      }
    });

  const setQuotedMessage = useStableCallback((message: LocalMessage | null) =>
    messageComposer.setQuotedMessage(message),
  );

  const messageComposerContextValue = useMemo(
    () => ({ channel, editing: editedMessage ?? undefined, messageComposer, thread }),
    [channel, editedMessage, messageComposer, thread],
  );

  const messageComposerAPIContextValue = useMemo(
    () => ({ clearEditingState, editScheduledMessage, setEditingState, setQuotedMessage }),
    [clearEditingState, editScheduledMessage, setEditingState, setQuotedMessage],
  );

  return (
    <MessageComposerContext.Provider value={messageComposerContextValue}>
      <MessageComposerAPIProvider value={messageComposerAPIContextValue}>
        {children}
      </MessageComposerAPIProvider>
    </MessageComposerContext.Provider>
  );
};

export const useMessageComposerContext = () => {
  const contextValue = useContext(MessageComposerContext) as unknown as MessageComposerContextValue;

  if (contextValue === DEFAULT_BASE_CONTEXT_VALUE && !isTestEnvironment()) {
    throw new Error(
      'The useMessageComposerContext hook was called outside of the MessageComposerContext provider.',
    );
  }

  return contextValue;
};
