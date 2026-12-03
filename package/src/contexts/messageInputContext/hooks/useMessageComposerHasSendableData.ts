import { useStateStore } from '@stream-io/state-store/react-bindings';

import { useMessageComposer } from './useMessageComposer';
import { pendingUploadsEnabledSelector } from './usePendingUploadsEnabled';

export const useMessageComposerHasSendableData = () => {
  const messageComposer = useMessageComposer();
  useStateStore(messageComposer.editingAuditState);
  // `hasSendableData` also depends on whether pending uploads may be sent, which is composer config
  // rather than composer state, so toggling `attachments.pendingUploadsEnabled` re-renders too.
  useStateStore(messageComposer.configState, pendingUploadsEnabledSelector);
  return messageComposer.hasSendableData;
};
