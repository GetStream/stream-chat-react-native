import { useMemo } from 'react';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { CommandSuggestion, MessageComposerState } from 'stream-chat';

import { useMessageComposer } from './useMessageComposer';

const hasQuotedMessageSelector = (state: MessageComposerState) => ({
  hasQuotedMessage: !!state.quotedMessage,
});

export const useIsCommandDisabled = (command: CommandSuggestion) => {
  const messageComposer = useMessageComposer();
  const { hasQuotedMessage } = useStateStore(messageComposer.state, hasQuotedMessageSelector);

  return useMemo(
    () => messageComposer.isCommandDisabled(command),
    // isCommandDisabled reads quotedMessage through the composer state getter.
    // Keep this dependency scoped to quote presence, not quote object identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [command, hasQuotedMessage, messageComposer],
  );
};
