import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { PollState } from 'stream-chat';

import { usePollContext } from '../../../contexts';

export const usePollStateStore = <
  T extends Readonly<Record<string, unknown> | Readonly<unknown[]>>,
>(
  selector: (nextValue: PollState) => T,
): T => {
  const { poll } = usePollContext();
  return useStateStore(poll.state, selector);
};
