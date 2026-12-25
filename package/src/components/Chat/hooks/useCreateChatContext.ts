import { useMemo } from 'react';

import type { ChatContextValue } from '../../../contexts/chatContext/ChatContext';

export const useCreateChatContext = ({
  client,
  getAppSettings,
  isMessageAIGenerated,
  searchController,
}: ChatContextValue) =>
  useMemo<ChatContextValue>(
    () => ({ client, getAppSettings, isMessageAIGenerated, searchController }),
    [client, getAppSettings, isMessageAIGenerated, searchController],
  );
