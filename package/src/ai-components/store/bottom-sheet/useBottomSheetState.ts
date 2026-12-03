import { useStateStore } from '@stream-io/state-store/react-bindings';

import { sheetStore } from './store';

export const useBottomSheetState = () => useStateStore(sheetStore);
