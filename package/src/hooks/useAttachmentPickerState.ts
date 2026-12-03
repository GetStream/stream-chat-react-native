import { useStateStore } from '@stream-io/state-store/react-bindings';

import { useAttachmentPickerContext } from '../contexts/attachmentPickerContext/AttachmentPickerContext';

export const useAttachmentPickerState = () => {
  const { attachmentPickerStore } = useAttachmentPickerContext();
  return useStateStore(attachmentPickerStore.state);
};
