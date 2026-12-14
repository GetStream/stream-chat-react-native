import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { CooldownTimerState } from 'stream-chat';

import { useChannelContext } from '../../../contexts/channelContext/ChannelContext';

const cooldownTimerStateSelector = (state: CooldownTimerState) => ({
  isCooldownActive: !!state.cooldownRemaining,
});

export const useIsCooldownActive = () => {
  const { channel } = useChannelContext();
  return useStateStore(channel.cooldownTimer.state, cooldownTimerStateSelector).isCooldownActive;
};
