import type { PropsWithChildren } from 'react';
import React, { useContext } from 'react';

import { DEFAULT_BASE_CONTEXT_VALUE } from '../utils/defaultBaseContextValue';

import { isTestEnvironment } from '../utils/isTestEnvironment';

export const allOwnCapabilities = {
  banChannelMembers: 'ban-channel-members',
  castPollVote: 'cast-poll-vote',
  deleteAnyMessage: 'delete-any-message',
  deleteOwnMessage: 'delete-own-message',
  flagMessage: 'flag-message',
  markRead: 'mark-read',
  pinMessage: 'pin-message',
  queryPollVotes: 'query-poll-votes',
  quoteMessage: 'quote-message',
  readEvents: 'read-events',
  sendLinks: 'send-links',
  sendMessage: 'send-message',
  sendPoll: 'send-poll',
  sendReaction: 'send-reaction',
  sendReply: 'send-reply',
  sendTypingEvents: 'send-typing-events',
  transcribeVoiceMessage: 'transcribe-voice-message',
  updateAnyMessage: 'update-any-message',
  updateChannelMembers: 'update-channel-members',
  updateOwnMessage: 'update-own-message',
  uploadFile: 'upload-file',
};

export type OwnCapability = keyof typeof allOwnCapabilities;

export type OwnCapabilitiesContextValue = Record<OwnCapability, boolean>;
export const OwnCapabilitiesContext = React.createContext(
  DEFAULT_BASE_CONTEXT_VALUE as OwnCapabilitiesContextValue,
);

export const OwnCapabilitiesProvider = ({
  children,
  value,
}: PropsWithChildren<{
  value: OwnCapabilitiesContextValue;
}>) => (
  <OwnCapabilitiesContext.Provider value={value as unknown as OwnCapabilitiesContextValue}>
    {children}
  </OwnCapabilitiesContext.Provider>
);

export const useOwnCapabilitiesContext = () => {
  const contextValue = useContext(OwnCapabilitiesContext);

  if (contextValue === DEFAULT_BASE_CONTEXT_VALUE && !isTestEnvironment()) {
    throw new Error(
      'The useOwnCapabilitiesContext hook was called outside the Channel Component. Make sure you have configured Channel component correctly - https://getstream.io/chat/docs/sdk/react-native/core-components/channel/',
    );
  }

  return contextValue;
};
