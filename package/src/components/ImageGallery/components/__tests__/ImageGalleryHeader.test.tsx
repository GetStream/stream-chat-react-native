import type { PropsWithChildren } from 'react';
import { useState } from 'react';
import type { SharedValue } from 'react-native-reanimated';
import { useSharedValue } from 'react-native-reanimated';

import { render, renderHook, waitFor } from '@testing-library/react-native';

import type { ImageGalleryContextValue } from '../../../../contexts/imageGalleryContext/ImageGalleryContext';
import { ImageGalleryContext } from '../../../../contexts/imageGalleryContext/ImageGalleryContext';
import { OverlayProvider } from '../../../../contexts/overlayContext/OverlayProvider';
import { generateImageAttachment } from '../../../../mock-builders/generator/attachment';
import { generateMessage } from '../../../../mock-builders/generator/message';
import { ImageGalleryStateStore } from '../../../../state-store/image-gallery-state-store';
import { ImageGalleryHeader } from '../ImageGalleryHeader';

const ImageGalleryComponentWrapper = ({ children }: PropsWithChildren) => {
  const initialImageGalleryStateStore = new ImageGalleryStateStore();
  const attachment = generateImageAttachment();
  initialImageGalleryStateStore.openImageGallery({
    messages: [
      generateMessage({
        attachments: [attachment],

        user: {} as any,
      }),
    ],
    selectedAttachmentUrl: (attachment as unknown as { url?: string }).url,
  });

  const [imageGalleryStateStore] = useState(initialImageGalleryStateStore);

  return (
    <OverlayProvider value={{ overlayOpacity: { value: 1 } as SharedValue<number> }}>
      <ImageGalleryContext.Provider
        value={{ imageGalleryStateStore } as unknown as ImageGalleryContextValue}
      >
        {children}
      </ImageGalleryContext.Provider>
    </OverlayProvider>
  );
};

it('doesnt fail if fromNow is not available on first render', async () => {
  try {
    let sharedValueOpacity: SharedValue<number>;
    let sharedValueVisible: SharedValue<number>;
    renderHook(() => {
      sharedValueOpacity = useSharedValue(1);
      sharedValueVisible = useSharedValue(1);
    });
    const { getAllByText } = render(
      <ImageGalleryComponentWrapper>
        <ImageGalleryHeader opacity={sharedValueOpacity!} visible={sharedValueVisible!} />
      </ImageGalleryComponentWrapper>,
    );
    await waitFor(() => {
      expect(getAllByText('Unknown User')).toBeTruthy();
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error(`Error encountered on first render of ImageGalleryHeader: ${error.message}`);
    }
  }
});
