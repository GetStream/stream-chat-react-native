import { useStateStore } from '@stream-io/state-store/react-bindings';

import { useAttachmentPickerContext } from '../contexts/attachmentPickerContext/AttachmentPickerContext';
import type { AttachmentPickerState } from '../state-store/attachment-picker-store';

const selector = (nextState: AttachmentPickerState) => ({
  selectedPicker: nextState.selectedPicker,
});

export const useAttachmentPickerState = () => {
  const { attachmentPickerStore } = useAttachmentPickerContext();
  return useStateStore(attachmentPickerStore.state, selector);
};
