import type { Channel, ChannelStateData, StreamChat } from 'stream-chat';

const initializedSelector = ({ initialized }: ChannelStateData) => ({ initialized });

/** The lists match a channel by its data, so one that is not loaded yet is added once it is. */
export const addToChannelLists = (client: StreamChat, channel: Channel) => {
  if (channel.initialized) {
    client.channelManager.ingestChannel(channel);
    return;
  }
  const unsubscribe = channel.state.subscribeWithSelector(
    initializedSelector,
    ({ initialized }) => {
      if (!initialized) return;
      unsubscribe();
      client.channelManager.ingestChannel(channel);
    },
  );
};
