import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { TextComposerState } from 'stream-chat';

import { useMessageComposer } from './useMessageComposer';

const activeCommandSelector = (state: TextComposerState) => ({
  command: state.command,
});

export const useActiveCommand = () => {
  const { textComposer } = useMessageComposer();
  const state = useStateStore(textComposer.state, activeCommandSelector);

  return state.command;
};
