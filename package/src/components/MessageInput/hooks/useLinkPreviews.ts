import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { LinkPreviewsManagerState } from 'stream-chat';
import { LinkPreviewsManager } from 'stream-chat';

import { useMessageComposer } from '../../../contexts';

const linkPreviewsManagerStateSelector = (state: LinkPreviewsManagerState) => ({
  linkPreviews: Array.from(state.previews.values()).filter((preview) =>
    LinkPreviewsManager.previewIsLoaded(preview),
  ),
});

export const useLinkPreviews = () => {
  const messageComposer = useMessageComposer();
  const { linkPreviewsManager } = messageComposer;
  const { linkPreviews } = useStateStore(
    linkPreviewsManager.state,
    linkPreviewsManagerStateSelector,
  );

  return linkPreviews;
};

export const useHasLinkPreviews = () => {
  const linkPreviews = useLinkPreviews();

  return linkPreviews.length > 0;
};
